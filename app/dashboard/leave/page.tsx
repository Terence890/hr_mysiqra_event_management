import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { LeaveRequestForm } from "@/components/dashboard/leave-request-form";
import { LeaveTable } from "@/components/dashboard/leave-table";
import { LeaveApprovalsTable } from "@/components/dashboard/leave-approvals-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function fmt(d: Date) { return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }

export default async function LeavePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[user.role as AppRole] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const employee = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  const canApprove = hasPermission(user.role as AppRole, "leave:approve") && user.role !== "EMPLOYEE";

  const leaveTypes = await db.leaveType.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true, annualQuota: true } });
  const year = new Date().getFullYear();

  if (employee) {
    for (const lt of leaveTypes) {
      await db.leaveBalance.upsert({
        where: { employeeId_leaveTypeId_year: { employeeId: employee.id, leaveTypeId: lt.id, year } },
        update: {},
        create: { employeeId: employee.id, leaveTypeId: lt.id, year, opening: lt.annualQuota, accrued: 0, used: 0, adjusted: 0, closing: lt.annualQuota },
      });
    }
  }

  const [requests, approvals, balances] = await Promise.all([
    employee ? db.leaveRequest.findMany({ where: { employeeId: employee.id }, orderBy: { createdAt: "desc" }, take: 10, include: { leaveType: { select: { name: true } } } }) : Promise.resolve([]),
    canApprove ? db.leaveRequest.findMany({
      where: user.role === "TEAM_MANAGER" ? {} : {},
      orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 20, include: { leaveType: { select: { name: true } }, employee: { select: { firstName: true, lastName: true } } },
    }) : Promise.resolve([]),
    employee ? db.leaveBalance.findMany({ where: { employeeId: employee.id, year }, include: { leaveType: { select: { name: true } } }, orderBy: { leaveType: { name: "asc" } } }) : Promise.resolve([]),
  ]);

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">LEAVE</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Leave</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Request leave, track status, and manage approvals (role-based).</p>
        </div>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5">
            <CardTitle className="font-heading text-lg font-semibold">My leave balance ({year})</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Annual quota, used, and remaining balance.</p>
          </CardHeader>
          <CardContent className="p-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {balances.map((b) => (
                <div key={b.id} className="rounded-xl border border-border/70 bg-background/40 p-4">
                  <p className="text-sm font-medium text-foreground">{b.leaveType.name}</p>
                  <p className="mt-2 font-heading text-2xl font-semibold text-foreground">{Number(b.closing)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Remaining · Used {Number(b.used)} / {Number(b.opening)}</p>
                </div>
              ))}
              {balances.length === 0 ? <p className="text-sm text-muted-foreground">No balance records yet.</p> : null}
            </div>
          </CardContent>
        </Card>

        <LeaveRequestForm leaveTypes={leaveTypes} />

        {canApprove ? <LeaveApprovalsTable rows={approvals.map((r) => ({ id: r.id, employee: `${r.employee.firstName} ${r.employee.lastName}`.trim(), type: r.leaveType.name, start: fmt(r.startDate), end: fmt(r.endDate), days: String(r.totalDays), status: r.status, reason: r.reason }))} /> : null}

        <LeaveTable rows={requests.map((r) => ({ id: r.id, type: r.leaveType.name, start: fmt(r.startDate), end: fmt(r.endDate), days: String(r.totalDays), status: r.status, reason: r.reason }))} />
      </div>
    </DashboardShell>
  );
}

