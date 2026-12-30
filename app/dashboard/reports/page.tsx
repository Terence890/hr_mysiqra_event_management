import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { ReportsPanel } from "@/components/dashboard/reports-panel";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function ReportsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;
  if (!["FOUNDER","ADMIN","HR_MANAGER"].includes(role)) redirect("/dashboard");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const [employeeCount, leaveCount, payrollRunCount] = await Promise.all([
    db.employee.count({ where: { status: "ACTIVE" } }),
    db.leaveRequest.count(),
    db.payrollRun.count(),
  ]);

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">REPORTS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Reports & Exports</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Export attendance, leave, and payroll data as CSV.</p>
        </div>
        <ReportsPanel employeeCount={employeeCount} leaveCount={leaveCount} payrollRunCount={payrollRunCount} />
      </div>
    </DashboardShell>
  );
}

