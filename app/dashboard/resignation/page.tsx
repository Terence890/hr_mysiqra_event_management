import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { ResignationForm } from "@/components/dashboard/resignation-form";
import { ResignationsTable } from "@/components/dashboard/resignations-table";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function fmt(d: Date) { return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }

export default async function ResignationPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;
  const canManage = ["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role);

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });

  const rows = await db.resignation.findMany({
    where: canManage ? {} : { employeeId: me?.id || "__none__" },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } } },
  });

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">RESIGNATION</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Resignation</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Submit and track resignation requests.</p>
        </div>

        {!canManage ? <ResignationForm /> : null}
        <ResignationsTable
          canManage={canManage}
          rows={rows.map((r) => ({ id: r.id, employee: `${r.employee.employeeCode} · ${r.employee.firstName} ${r.employee.lastName}`.trim(), preferredLastDay: fmt(r.preferredLastDay), notice: r.noticePeriodDays, reason: r.reason, status: r.status, submittedAt: fmt(r.submittedAt) }))}
        />
        {canManage ? <div className="rounded-xl border border-border/70 bg-card/60 p-4 text-sm text-muted-foreground">Employees submit resignations from their own account. Admin/HR can review, approve, reject, or mark completed here.</div> : null}
      </div>
    </DashboardShell>
  );
}
