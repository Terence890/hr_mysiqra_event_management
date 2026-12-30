import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/components/dashboard/print-button";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function money(v: unknown) { return `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }

export default async function PayslipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;
  const canReadAll = hasPermission(role, "payroll:read");

  const item = await db.payrollItem.findUnique({
    where: { id },
    include: {
      payrollRun: true,
      employee: { include: { department: { select: { name: true } }, designation: { select: { name: true } }, salaryStructures: { where: { isActive: true }, take: 1, orderBy: { effectiveFrom: "desc" } } } },
    },
  });
  if (!item) notFound();

  const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });
  if (!canReadAll && item.employeeId !== me?.id) redirect("/dashboard/payroll");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const emp = item.employee;
  const empName = [emp.firstName, emp.lastName].filter(Boolean).join(" ");
  const structure = emp.salaryStructures[0];

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">PAYSLIP</p>
            <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{item.payrollRun.label}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{empName} · {emp.employeeCode}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{item.payrollRun.status}</Badge>
            <Button asChild variant="outline" className="rounded-xl"><Link href="/dashboard/payroll">Back</Link></Button>
            <Button asChild variant="outline" className="rounded-xl"><Link href={`/api/payslips/${item.id}/pdf`} target="_blank">Download PDF</Link></Button>
            <PrintButton />
          </div>
        </div>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none print:border-black/20 print:shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <CardTitle className="font-heading text-xl font-semibold text-foreground">MYSIQRA HRMS</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Payslip for {item.payrollRun.label}</p>
              </div>
              <div className="text-sm text-muted-foreground">
                <p><span className="text-foreground">Employee:</span> {empName}</p>
                <p><span className="text-foreground">Code:</span> {emp.employeeCode}</p>
                <p><span className="text-foreground">Department:</span> {emp.department?.name ?? "—"}</p>
                <p><span className="text-foreground">Designation:</span> {emp.designation?.name ?? "—"}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-5 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground">EARNINGS</p>
                <div className="mt-3 space-y-2 text-sm">
                  <Row label="Payable hours" value={`${Number(item.payableHours)} hrs`} />
                  <Row label="Hourly rate" value={money(item.hourlyRate)} />
                  <Row label="Attendance earning" value={money(item.attendanceEarning)} />
                  <Row label="Incentives" value={money(item.incentiveAmount)} />
                  <Row label="Gross earning" value={money(item.grossEarning)} bold />
                </div>
              </div>
              <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground">DEDUCTIONS / SUMMARY</p>
                <div className="mt-3 space-y-2 text-sm">
                  <Row label="Present days" value={String(Number(item.presentDays))} />
                  <Row label="Scheduled work days" value={String(item.scheduledWorkDays)} />
                  <Row label="Total deductions" value={money(item.totalDeductions)} />
                  <Row label="Net pay" value={money(item.netPay)} bold />
                  <Row label="Status" value={item.status} />
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-gold/20 bg-gold/[0.06] p-4">
              <p className="text-xs text-muted-foreground">Monthly CTC (structure)</p>
              <p className="mt-1 font-heading text-2xl font-semibold text-foreground">{structure ? money(structure.ctcMonthly) : "—"}</p>
              <p className="mt-1 text-xs text-muted-foreground">Generated from attendance-based payroll calculation. For official PDF/storage, connect R2 payslip generation.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className={bold ? "font-semibold text-foreground" : "text-foreground"}>{value}</span>
    </div>
  );
}
