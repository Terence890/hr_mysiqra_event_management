import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { AttendanceCheckin } from "@/components/dashboard/attendance-checkin";
import { AttendanceAdminTable } from "@/components/dashboard/attendance-admin-table";
import { AttendanceCalendar } from "@/components/dashboard/attendance-calendar";
import { AttendanceCorrectionForm } from "@/components/dashboard/attendance-correction-form";
import { AttendanceCorrectionsTable } from "@/components/dashboard/attendance-corrections-table";
import { MissingCheckoutAlert } from "@/components/dashboard/missing-checkout-alert";
import { QrScanCard } from "@/components/dashboard/qr-scan-card";

export const dynamic = "force-dynamic";

function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function startOfDay(date = new Date()) { const d = new Date(date); d.setHours(0, 0, 0, 0); return d; }
function fmtTime(d?: Date | null) { return d ? d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : null; }
function fmtDate(d: Date) { return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }
function monthRange(monthStr?: string) {
  const now = new Date();
  const [y, m] = (monthStr || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`).split("-").map(Number);
  const start = new Date(y, (m || 1) - 1, 1); start.setHours(0,0,0,0);
  const end = new Date(y, (m || 1), 0); end.setHours(23,59,59,999);
  return { start, end, y, m: m || 1, label: start.toLocaleString("en-IN", { month: "long", year: "numeric" }), value: `${y}-${String(m || 1).padStart(2, "0")}` };
}

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ month?: string; employeeId?: string }> }) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[user.role as AppRole] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  const today = startOfDay();
  const mySession = me ? await db.attendanceSession.findUnique({ where: { employeeId_attendanceDate: { employeeId: me.id, attendanceDate: today } } }) : null;

  const canReadAll = hasPermission(user.role as AppRole, "attendance:read") && user.role !== "EMPLOYEE";
  const canManage = hasPermission(user.role as AppRole, "attendance:approve");
  const range = monthRange(params.month);
  const employees = canReadAll ? await db.employee.findMany({ orderBy: { firstName: "asc" }, take: 100, select: { id: true, employeeCode: true, firstName: true, lastName: true } }) : [];
  const selectedEmployeeId = canReadAll ? (params.employeeId || me?.id || employees[0]?.id || "") : (me?.id || "");

  const [monthSessions, todaySessions, corrections, missingCheckouts] = await Promise.all([
    selectedEmployeeId ? db.attendanceSession.findMany({ where: { employeeId: selectedEmployeeId, attendanceDate: { gte: range.start, lte: range.end } }, orderBy: { attendanceDate: "asc" }, select: { attendanceDate: true, status: true, checkInAt: true, checkOutAt: true, workMinutes: true } }) : Promise.resolve([]),
    canReadAll ? db.attendanceSession.findMany({ where: { attendanceDate: today }, orderBy: { createdAt: "desc" }, take: 20, include: { employee: { select: { employeeCode: true, firstName: true, lastName: true, department: { select: { name: true } } } } } }) : Promise.resolve([]),
    canManage
      ? db.attendanceCorrection.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } }, session: { select: { attendanceDate: true } } } })
      : me ? db.attendanceCorrection.findMany({ where: { employeeId: me.id }, orderBy: { createdAt: "desc" }, take: 10, include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } }, session: { select: { attendanceDate: true } } } }) : Promise.resolve([]),
    canReadAll ? db.attendanceSession.findMany({ where: { checkInAt: { not: null }, checkOutAt: null }, orderBy: { attendanceDate: "desc" }, take: 50, include: { employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } } } }) : Promise.resolve([]),
  ]);

  const missingRows = Object.values(missingCheckouts.reduce<Record<string, { id: string; name: string; code: string; date: string; daysMissing: number }>>((acc, s) => {
    const key = s.employee.id;
    if (!acc[key]) acc[key] = { id: key, name: `${s.employee.firstName} ${s.employee.lastName}`.trim(), code: s.employee.employeeCode, date: fmtDate(s.attendanceDate), daysMissing: 0 };
    acc[key].daysMissing += 1;
    return acc;
  }, {}));

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">ATTENDANCE</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Attendance</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">GPS/QR check-in, calendar view, and correction approvals.</p>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <AttendanceCheckin checkedInAt={fmtTime(mySession?.checkInAt)} checkedOutAt={fmtTime(mySession?.checkOutAt)} checkedInAtIso={mySession?.checkInAt?.toISOString() ?? null} checkedOutAtIso={mySession?.checkOutAt?.toISOString() ?? null} status={mySession?.status ?? null} />
          <QrScanCard isCheckedIn={!!mySession?.checkInAt} isCheckedOut={!!mySession?.checkOutAt} />
        </div>

        <AttendanceCalendar
          monthLabel={range.label} monthValue={range.value} year={range.y} month={range.m} canReadAll={canReadAll} canManage={canManage}
          employees={employees.map((e) => ({ id: e.id, name: `${e.firstName} ${e.lastName}`.trim(), code: e.employeeCode }))}
          selectedEmployeeId={selectedEmployeeId}
          sessions={monthSessions.map((s) => ({ date: s.attendanceDate.toISOString().slice(0, 10), status: s.status, checkIn: fmtTime(s.checkInAt), checkOut: fmtTime(s.checkOutAt), workMinutes: s.workMinutes }))}
        />

        {canReadAll ? <MissingCheckoutAlert rows={missingRows} /> : null}

        {canReadAll ? <AttendanceAdminTable sessions={todaySessions.map((s) => ({ id: s.id, code: s.employee.employeeCode, name: `${s.employee.firstName} ${s.employee.lastName}`.trim(), department: s.employee.department?.name ?? "—", checkIn: fmtTime(s.checkInAt) ?? "—", checkOut: fmtTime(s.checkOutAt) ?? "—", hours: s.workMinutes ? `${Math.floor(s.workMinutes / 60)}h ${s.workMinutes % 60}m` : "—", status: s.status }))} /> : null}

        <AttendanceCorrectionForm />

        <AttendanceCorrectionsTable canApprove={canManage} rows={corrections.map((c) => ({ id: c.id, employee: `${c.employee.firstName} ${c.employee.lastName}`.trim(), date: fmtDate(c.session.attendanceDate), reason: c.reason, requestedIn: fmtTime(c.requestedCheckInAt) ?? "—", requestedOut: fmtTime(c.requestedCheckOutAt) ?? "—", status: c.status }))} />
      </div>
    </DashboardShell>
  );
}



