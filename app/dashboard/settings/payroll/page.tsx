import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { PayrollRulesForm } from "@/components/dashboard/payroll-rules-form";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function PayrollSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role)) redirect("/dashboard");
  const role = user.role as AppRole;
  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const setting = await db.companySetting.findUnique({ where: { key: "payroll_rules" } });
  const rules = (setting?.value as any) || {};

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Payroll Settings</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Configure deduction/tax rules used in payroll generation.</p>
        </div>
        <PayrollRulesForm pfPercent={Number(rules.pfPercent ?? 0)} esiPercent={Number(rules.esiPercent ?? 0)} professionalTaxMonthly={Number(rules.professionalTaxMonthly ?? 0)} />
      </div>
    </DashboardShell>
  );
}
