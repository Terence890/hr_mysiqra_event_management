"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";
import { verifyAttendanceQrToken } from "@/lib/attendance/qr";

type ActionResult = { ok: boolean; message: string };
type Coords = { latitude: number; longitude: number; accuracy?: number; qrToken?: string };

function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function startOfDay(date = new Date()) { const d = new Date(date); d.setHours(0, 0, 0, 0); return d; }

async function getEmployeeForCurrentUser() {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized." as const };
  const employee = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  if (!employee) return { error: "No employee profile linked to this account." as const };
  return { user, employee };
}

function validateQr(qrToken: string | undefined, officeId?: string | null) {
  if (!qrToken) return { qrValid: false, reason: null as string | null };
  const result = verifyAttendanceQrToken(qrToken);
  if (!result.ok) return { qrValid: false, reason: result.reason };
  if (officeId && result.officeLocationId !== officeId) return { qrValid: false, reason: "QR code is for a different office location." };
  return { qrValid: true, reason: null as string | null };
}

export async function checkInAction(coords: Coords): Promise<ActionResult> {
  const ctx = await getEmployeeForCurrentUser();
  if ("error" in ctx) return { ok: false, message: String(ctx.error) };
  const { employee } = ctx;

  const office = await db.officeLocation.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  const now = new Date();
  const today = startOfDay(now);

  const qr = validateQr(coords.qrToken, office?.id);
  if (!coords.qrToken) return { ok: false, message: "Please scan the office QR code to check in." };
  if (!qr.qrValid) return { ok: false, message: qr.reason || "Invalid QR code." };

  let distance: number | null = null;
  let gpsValid = true;
  let failureReason: string | null = null;
  if (office && Number(office.latitude) !== 0 && Number(office.longitude) !== 0) {
    distance = distanceMeters(coords.latitude, coords.longitude, Number(office.latitude), Number(office.longitude));
    gpsValid = distance <= office.radiusMeters;
    if (!gpsValid) failureReason = `Outside office radius (${Math.round(distance)}m).`;
  }

  const existing = await db.attendanceSession.findUnique({ where: { employeeId_attendanceDate: { employeeId: employee.id, attendanceDate: today } } });
  if (existing?.checkInAt) return { ok: false, message: "You have already checked in today." };

  const rulesSetting = await db.companySetting.findUnique({ where: { key: "attendance_rules" } });
  const rules = (rulesSetting?.value as any) || {};
  const start = new Date(today); start.setHours(Number(rules.workStartHour ?? 10), Number(rules.workStartMinute ?? 0), 0, 0);
  const lateCutoff = new Date(start.getTime() + Number(rules.lateAfterMinutes ?? 15) * 60000);
  const isLate = now > lateCutoff;

  const verified = gpsValid || qr.qrValid;
  const status = !verified ? "PENDING_REVIEW" : (isLate ? "LATE" : "PRESENT");
  const session = await db.attendanceSession.upsert({
    where: { employeeId_attendanceDate: { employeeId: employee.id, attendanceDate: today } },
    update: { checkInAt: now, status, isLate, officeLocationId: office?.id ?? null },
    create: { employeeId: employee.id, officeLocationId: office?.id ?? null, attendanceDate: today, checkInAt: now, status, isLate },
  });

  await db.attendanceEvent.create({
    data: { employeeId: employee.id, sessionId: session.id, officeLocationId: office?.id ?? null, type: "CHECK_IN", occurredAt: now, latitude: coords.latitude, longitude: coords.longitude, accuracyMeters: coords.accuracy, distanceMeters: distance ?? undefined, qrChallenge: coords.qrToken ?? null, qrValid: qr.qrValid, gpsValid, verificationStatus: verified ? "VERIFIED" : "PENDING", failureReason },
  });

  revalidatePath("/dashboard/attendance");
  return { ok: true, message: verified ? "Checked in successfully." : "Checked in, but verification is pending review (GPS/QR)." };
}

export async function checkOutAction(coords: Coords): Promise<ActionResult> {
  const ctx = await getEmployeeForCurrentUser();
  if ("error" in ctx) return { ok: false, message: String(ctx.error) };
  const { employee } = ctx;

  const office = await db.officeLocation.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  const now = new Date();
  const today = startOfDay(now);
  const session = await db.attendanceSession.findUnique({ where: { employeeId_attendanceDate: { employeeId: employee.id, attendanceDate: today } } });
  if (!session?.checkInAt) return { ok: false, message: "You need to check in first." };
  if (session.checkOutAt) return { ok: false, message: "You have already checked out today." };

  const qr = validateQr(coords.qrToken, office?.id);
  if (!coords.qrToken) return { ok: false, message: "Please scan the office QR code to check out." };
  if (!qr.qrValid) return { ok: false, message: qr.reason || "Invalid QR code." };

  let distance: number | null = null;
  let gpsValid = true;
  let failureReason: string | null = null;
  if (office && Number(office.latitude) !== 0 && Number(office.longitude) !== 0) {
    distance = distanceMeters(coords.latitude, coords.longitude, Number(office.latitude), Number(office.longitude));
    gpsValid = distance <= office.radiusMeters;
    if (!gpsValid) failureReason = `Outside office radius (${Math.round(distance)}m).`;
  }

  const workMinutes = Math.max(0, Math.round((now.getTime() - session.checkInAt.getTime()) / 60000));
  const rulesSetting = await db.companySetting.findUnique({ where: { key: "attendance_rules" } });
  const rules = (rulesSetting?.value as any) || {};
  const halfDayMinutes = Number(rules.halfDayMinutes ?? 240);
  const isHalfDay = workMinutes < halfDayMinutes;
  const verified = gpsValid || qr.qrValid;
  const status = !verified ? "PENDING_REVIEW" : (isHalfDay ? "HALF_DAY" : (session.isLate ? "LATE" : "PRESENT"));
  await db.attendanceSession.update({ where: { id: session.id }, data: { checkOutAt: now, workMinutes, payableMinutes: workMinutes, isMissingCheckout: false, isHalfDay, status } });
  await db.attendanceEvent.create({
    data: { employeeId: employee.id, sessionId: session.id, officeLocationId: office?.id ?? null, type: "CHECK_OUT", occurredAt: now, latitude: coords.latitude, longitude: coords.longitude, accuracyMeters: coords.accuracy, distanceMeters: distance ?? undefined, qrChallenge: coords.qrToken ?? null, qrValid: qr.qrValid, gpsValid, verificationStatus: verified ? "VERIFIED" : "PENDING", failureReason },
  });

  revalidatePath("/dashboard/attendance");
  return { ok: true, message: verified ? "Checked out successfully." : "Checked out, but verification is pending review (GPS/QR)." };
}



