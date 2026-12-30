import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission } from "@/lib/rbac";
import { ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import type { DashboardUser, Stat, AttendanceRow, PendingAction } from "@/components/dashboard/types";
import { Calendar03Icon, CheckmarkCircle01Icon, Clock01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function startOfDay(date = new Date()) { const d = new Date(date); d.setHours(0,0,0,0); return d; }
function fmtTime(d?: Date | null) { return d ? d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"; }
function minsLabel(mins: number) { return `${Math.floor(mins/60)}h ${mins%60}m`; }
function money(v: unknown) { return `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`; }

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  let stats: Stat[] | undefined;
  let attendanceRows: AttendanceRow[] | undefined;
  let pendingActions: PendingAction[] | undefined;
  let overviewDays: { day: string; present: number; total: number }[] | undefined;
  let overviewMeta: { onTime: number; late: number; missingCheckout: number } | undefined;
  let payroll: { label: string; status: string; net: string; gross: string; incentives: string; deductions: string } | null | undefined;
  let departments: { name: string; present: number; total: number }[] | undefined;

  try {
    const today = startOfDay();
    const canReadAll = hasPermission(role, "attendance:read") && role !== "EMPLOYEE";
    const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });

    if (canReadAll) {
      const since = new Date(today); since.setDate(since.getDate() - 6);
      const [totalEmployees, presentToday, onLeave, pendingLeave, pendingCorrections, sessions, leaves, weekSessions, latestPayroll, deptRows, todaySessions] = await Promise.all([
        db.employee.count({ where: { status: "ACTIVE" } }),
        db.attendanceSession.count({ where: { attendanceDate: today, status: { in: ["PRESENT", "LATE", "HALF_DAY", "PENDING_REVIEW"] } } }),
        db.leaveRequest.count({ where: { status: "APPROVED", startDate: { lte: today }, endDate: { gte: today } } }),
        db.leaveRequest.count({ where: { status: { in: ["PENDING", "MANAGER_APPROVED"] } } }),
        db.attendanceCorrection.count({ where: { status: "PENDING" } }),
        db.attendanceSession.findMany({ where: { attendanceDate: today }, orderBy: { createdAt: "desc" }, take: 5, include: { employee: { select: { employeeCode: true, firstName: true, lastName: true, department: { select: { name: true } } } } } }),
        db.leaveRequest.findMany({ where: { status: { in: ["PENDING", "MANAGER_APPROVED"] } }, orderBy: { createdAt: "desc" }, take: 4, include: { employee: { select: { firstName: true, lastName: true } }, leaveType: { select: { name: true } } } }),
        db.attendanceSession.findMany({ where: { attendanceDate: { gte: since, lte: today } }, select: { attendanceDate: true, status: true } }),
        db.payrollRun.findFirst({ orderBy: [{ periodYear: "desc" }, { periodMonth: "desc" }], select: { label: true, status: true, totalNet: true, totalGross: true, totalIncentives: true, totalDeductions: true } }),
        db.department.findMany({ orderBy: { name: "asc" }, include: { employees: { where: { status: "ACTIVE" }, select: { id: true } } } }),
        db.attendanceSession.findMany({ where: { attendanceDate: today, status: { in: ["PRESENT","LATE","HALF_DAY","PENDING_REVIEW","MISSING_CHECKOUT"] } }, select: { employeeId: true, status: true } }),
      ]);

      const pendingTotal = pendingLeave + pendingCorrections;
      stats = [
        { label: "Total Employees", value: String(totalEmployees), note: "Active in system", icon: UserGroupIcon, tone: "gold" },
        { label: "Present Today", value: String(presentToday), note: "Checked in today", icon: CheckmarkCircle01Icon, tone: "success" },
        { label: "On Leave Today", value: String(onLeave), note: "Approved leave", icon: Calendar03Icon, tone: "warn" },
        { label: "Pending Actions", value: String(pendingTotal), note: `${pendingLeave} leave · ${pendingCorrections} attendance`, icon: Clock01Icon, tone: "muted" },
      ];
      attendanceRows = sessions.map((s) => ({ id: s.employee.employeeCode, name: `${s.employee.firstName} ${s.employee.lastName}`.trim(), dept: s.employee.department?.name ?? "—", checkIn: fmtTime(s.checkInAt), checkOut: fmtTime(s.checkOutAt), hours: s.workMinutes ? minsLabel(s.workMinutes) : "—", status: s.status === "PENDING_REVIEW" ? "Missing checkout" : s.status === "PRESENT" ? "Present" : s.status.replaceAll("_", " ") }));
      pendingActions = leaves.map((l) => ({ title: "Leave request", meta: `${l.employee.firstName} ${l.employee.lastName} · ${l.leaveType.name}`, tag: "Leave", tagTone: "warn" as const }));
      if (pendingCorrections > 0) pendingActions.unshift({ title: "Attendance corrections", meta: `${pendingCorrections} request(s) pending review`, tag: "Attendance", tagTone: "danger" });

      overviewDays = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(since); d.setDate(since.getDate() + i);
        const key = d.toDateString();
        const daySessions = weekSessions.filter((s) => s.attendanceDate.toDateString() === key);
        const present = daySessions.filter((s) => ["PRESENT","LATE","HALF_DAY","PENDING_REVIEW","MISSING_CHECKOUT"].includes(s.status)).length;
        return { day: d.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 3), present, total: totalEmployees };
      });
      overviewMeta = { onTime: todaySessions.filter((s) => s.status === "PRESENT").length, late: todaySessions.filter((s) => s.status === "LATE").length, missingCheckout: todaySessions.filter((s) => s.status === "PENDING_REVIEW" || s.status === "MISSING_CHECKOUT").length };
      payroll = latestPayroll ? { label: latestPayroll.label, status: latestPayroll.status, net: money(latestPayroll.totalNet), gross: money(latestPayroll.totalGross), incentives: money(latestPayroll.totalIncentives), deductions: money(latestPayroll.totalDeductions) } : null;
      const presentByEmp = new Set(todaySessions.map((s) => s.employeeId));
      departments = deptRows.map((d) => ({ name: d.name, total: d.employees.length, present: d.employees.filter((e) => presentByEmp.has(e.id)).length })).filter((d) => d.total > 0);
    } else if (me) {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
      const [todaySession, monthSessions, pendingLeaves, myLeaves] = await Promise.all([
        db.attendanceSession.findUnique({ where: { employeeId_attendanceDate: { employeeId: me.id, attendanceDate: today } } }),
        db.attendanceSession.findMany({ where: { employeeId: me.id, attendanceDate: { gte: monthStart, lte: monthEnd } } }),
        db.leaveRequest.count({ where: { employeeId: me.id, status: { in: ["PENDING", "MANAGER_APPROVED"] } } }),
        db.leaveRequest.findMany({ where: { employeeId: me.id }, orderBy: { createdAt: "desc" }, take: 4, include: { leaveType: { select: { name: true } } } }),
      ]);
      const monthMinutes = monthSessions.reduce((a, s) => a + (s.workMinutes || 0), 0);
      const presentDays = monthSessions.filter((s) => ["PRESENT","LATE","HALF_DAY","PENDING_REVIEW"].includes(s.status)).length;
      const todayMinutes = todaySession?.workMinutes || 0;
      stats = [
        { label: "Today's Status", value: todaySession?.status?.replaceAll("_", " ") ?? "NOT CHECKED IN", note: todaySession?.checkInAt ? `In: ${fmtTime(todaySession.checkInAt)}` : "No check-in yet", icon: CheckmarkCircle01Icon, tone: "gold" },
        { label: "Today's Hours", value: todayMinutes ? minsLabel(todayMinutes) : "0h 0m", note: todaySession?.checkOutAt ? `Out: ${fmtTime(todaySession.checkOutAt)}` : "Working / not checked out", icon: Clock01Icon, tone: "success" },
        { label: "This Month Hours", value: minsLabel(monthMinutes), note: `${presentDays} present day(s)`, icon: Calendar03Icon, tone: "warn" },
        { label: "Pending Leaves", value: String(pendingLeaves), note: "Awaiting approval", icon: UserGroupIcon, tone: "muted" },
      ];
      attendanceRows = monthSessions.sort((a,b)=> +b.attendanceDate - +a.attendanceDate).slice(0,7).map((s) => ({ id: s.attendanceDate.toISOString().slice(0,10), name: s.attendanceDate.toLocaleDateString("en-IN", { weekday:"short", day:"2-digit", month:"short" }), dept: "My attendance", checkIn: fmtTime(s.checkInAt), checkOut: fmtTime(s.checkOutAt), hours: s.workMinutes ? minsLabel(s.workMinutes) : "—", status: s.status === "PENDING_REVIEW" ? "Missing checkout" : s.status.replaceAll("_"," ") }));
      pendingActions = myLeaves.map((l) => ({ title: `${l.leaveType.name} leave`, meta: `${l.startDate.toLocaleDateString("en-IN")} - ${l.endDate.toLocaleDateString("en-IN")}`, tag: l.status, tagTone: l.status === "APPROVED" ? "gold" as const : l.status === "REJECTED" ? "danger" as const : "warn" as const }));
      // simple employee overview (last 7 own days)
      const since = new Date(today); since.setDate(since.getDate() - 6);
      const myWeek = monthSessions.filter((s) => s.attendanceDate >= since && s.attendanceDate <= today);
      overviewDays = Array.from({ length: 7 }).map((_, i) => { const d = new Date(since); d.setDate(since.getDate() + i); const s = myWeek.find((x) => x.attendanceDate.toDateString() === d.toDateString()); return { day: d.toLocaleDateString("en-IN", { weekday: "short" }).slice(0,3), present: s && ["PRESENT","LATE","HALF_DAY","PENDING_REVIEW"].includes(s.status) ? 1 : 0, total: 1 }; });
      overviewMeta = { onTime: todaySession?.status === "PRESENT" ? 1 : 0, late: todaySession?.status === "LATE" ? 1 : 0, missingCheckout: todaySession?.status === "PENDING_REVIEW" ? 1 : 0 };
    }
  } catch {
    // fallbacks
  }

  return (
    <DashboardShell user={dashboardUser}>
      <DashboardContent user={dashboardUser} stats={stats} attendanceRows={attendanceRows} pendingActions={pendingActions} overviewDays={overviewDays} overviewMeta={overviewMeta} payroll={payroll} departments={departments} />
    </DashboardShell>
  );
}
