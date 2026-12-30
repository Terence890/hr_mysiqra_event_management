import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
function startOfDay(date = new Date()) { const d = new Date(date); d.setHours(0, 0, 0, 0); return d; }

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  const url = new URL(request.url);
  const token = url.searchParams.get("secret");
  if (secret && auth !== `Bearer ${secret}` && token !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = startOfDay();
  const rulesSetting = await db.companySetting.findUnique({ where: { key: "attendance_rules" } });
  const rules = (rulesSetting?.value as any) || {};
  const weekendDays: number[] = Array.isArray(rules.weekendDays) ? rules.weekendDays.map(Number) : [0];
  const isWeekend = weekendDays.includes(today.getDay());
  const dayEnd = new Date(today); dayEnd.setHours(23,59,59,999); const holiday = await db.holiday.findFirst({ where: { date: { gte: today, lte: dayEnd } } });
  if (isWeekend || holiday) {
    const flagged = await db.attendanceSession.updateMany({ where: { checkInAt: { not: null }, checkOutAt: null, attendanceDate: { lt: today }, NOT: { status: "MISSING_CHECKOUT" } }, data: { status: "MISSING_CHECKOUT" } });
    return NextResponse.json({ ok: true, skipped: true, reason: isWeekend ? "weekend" : "holiday", date: today.toISOString(), closedMissing: flagged.count });
  }

  const employees = await db.employee.findMany({ where: { status: "ACTIVE" }, select: { id: true } });
  let createdAbsent = 0;

  for (const emp of employees) {
    const existing = await db.attendanceSession.findUnique({ where: { employeeId_attendanceDate: { employeeId: emp.id, attendanceDate: today } }, select: { id: true } });
    if (existing) continue;
    const onLeave = await db.leaveRequest.findFirst({ where: { employeeId: emp.id, status: "APPROVED", startDate: { lte: today }, endDate: { gte: today } }, select: { id: true } });
    await db.attendanceSession.create({
      data: { employeeId: emp.id, attendanceDate: today, status: onLeave ? "ON_LEAVE" : "ABSENT", notes: onLeave ? "Auto-marked on leave by cron" : "Auto-marked absent by system cron" },
    });
    createdAbsent++;
  }

  const flagged = await db.attendanceSession.updateMany({
    where: { checkInAt: { not: null }, checkOutAt: null, attendanceDate: { lt: today }, NOT: { status: "MISSING_CHECKOUT" } },
    data: { status: "MISSING_CHECKOUT" },
  });

  return NextResponse.json({ ok: true, date: today.toISOString(), createdAbsent, closedMissing: flagged.count, checkedEmployees: employees.length });
}



