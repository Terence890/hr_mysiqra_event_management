"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser, requirePermission } from "@/lib/rbac";
import { writeAuditLog } from "@/lib/audit";

const requestSchema = z.object({
  date: z.string().min(1, "Date is required"),
  reason: z.string().trim().min(5, "Reason is required"),
  checkInTime: z.string().optional().or(z.literal("")),
  checkOutTime: z.string().optional().or(z.literal("")),
});

export type CorrectionState = { ok: boolean; message?: string };

function combine(dateStr: string, timeStr?: string) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(":").map(Number);
  const d = new Date(dateStr);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}

export async function requestAttendanceCorrectionAction(_: CorrectionState, formData: FormData): Promise<CorrectionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized." };
  const employee = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  if (!employee) return { ok: false, message: "No employee profile linked to this account." };

  const parsed = requestSchema.safeParse({
    date: formData.get("date"),
    reason: formData.get("reason"),
    checkInTime: formData.get("checkInTime") || "",
    checkOutTime: formData.get("checkOutTime") || "",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid input." };

  const day = new Date(parsed.data.date); day.setHours(0,0,0,0);
  const session = await db.attendanceSession.upsert({
    where: { employeeId_attendanceDate: { employeeId: employee.id, attendanceDate: day } },
    update: {},
    create: { employeeId: employee.id, attendanceDate: day, status: "PENDING_REVIEW" },
  });

  await db.attendanceCorrection.create({
    data: {
      sessionId: session.id,
      employeeId: employee.id,
      reason: parsed.data.reason,
      requestedCheckInAt: combine(parsed.data.date, parsed.data.checkInTime || undefined),
      requestedCheckOutAt: combine(parsed.data.date, parsed.data.checkOutTime || undefined),
      status: "PENDING",
    },
  });

  revalidatePath("/dashboard/attendance");
  return { ok: true, message: "Correction request submitted for review." };
}

export async function reviewAttendanceCorrectionAction(formData: FormData): Promise<void> {
  await requirePermission("attendance:approve");
  const id = String(formData.get("id") || "");
  const decision = String(formData.get("decision") || "");
  if (!id || !["APPROVED", "REJECTED"].includes(decision)) return;

  const correction = await db.attendanceCorrection.findUnique({ where: { id }, include: { session: true } });
  if (!correction || correction.status !== "PENDING") return;

  await db.$transaction(async (tx) => {
    await tx.attendanceCorrection.update({
      where: { id },
      data: { status: decision as "APPROVED" | "REJECTED", reviewedAt: new Date(), reviewNote: decision === "APPROVED" ? "Approved by HR/Admin" : "Rejected by HR/Admin" },
    });

    if (decision === "APPROVED") {
      const checkInAt = correction.requestedCheckInAt ?? correction.session.checkInAt;
      const checkOutAt = correction.requestedCheckOutAt ?? correction.session.checkOutAt;
      const workMinutes = checkInAt && checkOutAt ? Math.max(0, Math.round((checkOutAt.getTime() - checkInAt.getTime()) / 60000)) : correction.session.workMinutes;
      await tx.attendanceSession.update({
        where: { id: correction.sessionId },
        data: { checkInAt, checkOutAt, workMinutes, payableMinutes: workMinutes, isMissingCheckout: !checkOutAt, status: "PRESENT" },
      });
    }
  });

  await writeAuditLog({ action: `ATTENDANCE_CORRECTION_${decision}`, entityType: "AttendanceCorrection", entityId: id, summary: `Attendance correction ${decision.toLowerCase()}` });
  revalidatePath("/dashboard/attendance");
}

