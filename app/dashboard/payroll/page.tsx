import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { SalaryStructureForm } from "@/components/dashboard/salary-structure-form";
import { IncentiveForm } from "@/components/dashboard/incentive-form";
import { PayrollRunForm } from "@/components/dashboard/payroll-run-form";
import { PayrollTable } from "@/components/dashboard/payroll-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updatePayrollRunStatusAction } from "@/app/actions/payroll";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function money(v: unknown) { return `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`; }

export default async function PayrollPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;
  const canReadAll = hasPermission(role, "payroll:read");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const employee = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });

  const [employees, runs, pendingIncentives, myItems, myStructure, myIncentives] = await Promise.all([
    canReadAll ? db.employee.findMany({ where: { status: "ACTIVE" }, orderBy: { firstName: "asc" }, select: { id: true, employeeCode: true, firstName: true, lastName: true } }) : Promise.resolve([]),
    canReadAll ? db.payrollRun.findMany({ orderBy: [{ periodYear: "desc" }, { periodMonth: "desc" }], take: 6, include: { items: { include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } } }, orderBy: { generatedAt: "asc" } } } }) : Promise.resolve([]),
    canReadAll ? db.incentive.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "desc" }, take: 10, include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } } } }) : Promise.resolve([]),
    employee ? db.payrollItem.findMany({ where: { employeeId: employee.id }, orderBy: { generatedAt: "desc" }, take: 12, include: { payrollRun: { select: { label: true, status: true, periodMonth: true, periodYear: true } } } }) : Promise.resolve([]),
    employee ? db.salaryStructure.findFirst({ where: { employeeId: employee.id, isActive: true }, orderBy: { effectiveFrom: "desc" } }) : Promise.resolve(null),
    employee ? db.incentive.findMany({ where: { employeeId: employee.id }, orderBy: { createdAt: "desc" }, take: 8 }) : Promise.resolve([]),
  ]);

  const canWrite = hasPermission(role, "payroll:write");
  const canSalary = hasPermission(role, "employees:salary");
  const canApproveIncentive = hasPermission(role, "incentives:approve");
  const canApprovePayroll = hasPermission(role, "payroll:approve");

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">PAYROLL</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{canReadAll ? "Payroll & Salary" : "My Payroll"}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{canReadAll ? "Salary structures, incentives, and attendance-based payroll runs." : "Your salary, incentives, and payslip history."}</p>
        </div>

        {!canReadAll ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard label="Monthly CTC" value={myStructure ? money(myStructure.ctcMonthly) : "—"} note="Current salary structure" />
            <SummaryCard label="Hourly rate" value={myStructure ? money(myStructure.hourlyRate) : "—"} note="Used for attendance payroll" />
            <SummaryCard label="Payslips" value={String(myItems.length)} note="Available records" />
            <SummaryCard label="Incentives" value={String(myIncentives.length)} note="Recent incentive entries" />
          </div>
        ) : null}

        {canReadAll ? (
          <>
            <div className="grid gap-6 xl:grid-cols-2">
              {canSalary ? <SalaryStructureForm employees={employees.map((e) => ({ id: e.id, label: `${e.employeeCode} · ${e.firstName} ${e.lastName}` }))} /> : null}
              {canWrite ? <IncentiveForm employees={employees.map((e) => ({ id: e.id, label: `${e.employeeCode} · ${e.firstName} ${e.lastName}` }))} /> : null}
            </div>
            {canWrite ? <PayrollRunForm /> : null}
            {runs.length > 0 ? (
              <Card className="border-border/80 bg-card/80 py-0 shadow-none">
                <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Payroll run actions</CardTitle><p className="mt-1 text-sm text-muted-foreground">Approve, lock, or mark payroll runs as paid.</p></CardHeader>
                <CardContent className="p-5 space-y-3">
                  {runs.map((r) => (
                    <div key={r.id} className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div><p className="text-sm font-medium text-foreground">{r.label}</p><p className="mt-1 text-xs text-muted-foreground">Net {money(r.totalNet)} · {r.items.length} employees</p></div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{r.status}</Badge>
                        {canApprovePayroll && r.status === "DRAFT" ? <form action={updatePayrollRunStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="APPROVED" /><Button size="sm" type="submit" className="rounded-lg bg-gold text-[#1A1408] hover:bg-gold-dark">Approve</Button></form> : null}
                        {canApprovePayroll && r.status === "APPROVED" ? <form action={updatePayrollRunStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="LOCKED" /><Button size="sm" variant="outline" type="submit" className="rounded-lg">Lock</Button></form> : null}
                        {canApprovePayroll && r.status === "LOCKED" ? <form action={updatePayrollRunStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="PAID" /><Button size="sm" variant="outline" type="submit" className="rounded-lg">Mark paid</Button></form> : null}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : null}
            <PayrollTable runs={runs} pendingIncentives={pendingIncentives.map((i) => ({ id: i.id, employee: `${i.employee.employeeCode} · ${i.employee.firstName} ${i.employee.lastName}`, title: i.title, amount: Number(i.amount), status: i.status }))} canApproveIncentive={canApproveIncentive} />
          </>
        ) : null}

        {!canReadAll ? (
          <Card className="border-border/80 bg-card/80 py-0 shadow-none">
            <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">My incentives</CardTitle><p className="mt-1 text-sm text-muted-foreground">Recent incentive records.</p></CardHeader>
            <CardContent className="p-5">
              {myIncentives.length === 0 ? <p className="text-sm text-muted-foreground">No incentives yet.</p> : <div className="space-y-3">{myIncentives.map((i) => (<div key={i.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/40 p-4"><div><p className="text-sm font-medium text-foreground">{i.title}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(i.incentiveDate).toLocaleDateString("en-IN")}</p></div><div className="text-right"><p className="text-sm font-medium text-foreground">{money(i.amount)}</p><Badge className="mt-1 rounded-lg border border-border bg-muted text-muted-foreground">{i.status}</Badge></div></div>))}</div>}
            </CardContent>
          </Card>
        ) : null}

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">{canReadAll ? "My payslips" : "Payslip history"}</CardTitle><p className="mt-1 text-sm text-muted-foreground">Your own payroll records.</p></CardHeader>
          <CardContent className="p-5">
            {myItems.length === 0 ? <p className="text-sm text-muted-foreground">No payslips yet. Payslips appear after HR generates payroll.</p> : (
              <div className="space-y-3">
                {myItems.map((item) => (
                  <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div><p className="text-sm font-medium text-foreground">{item.payrollRun.label}</p><p className="mt-1 text-xs text-muted-foreground">Net {money(item.netPay)} · Gross {money(item.grossEarning)} · {Number(item.payableHours)} hrs</p></div>
                    <div className="flex items-center gap-2"><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{item.payrollRun.status}</Badge><Button asChild size="sm" variant="outline" className="rounded-lg"><Link href={`/dashboard/payroll/${item.id}`}>View payslip</Link></Button></div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

function SummaryCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-3 font-heading text-2xl font-semibold text-foreground">{value}</p><p className="mt-2 text-xs text-muted-foreground">{note}</p></CardContent></Card>
  );
}
