import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { CreateAssetForm } from "@/components/dashboard/asset-create-form";
import { AssetsTable } from "@/components/dashboard/assets-table";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function AssetsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;
  const canManage = ["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role);

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });

  const [assets, employees] = await Promise.all([
    db.asset.findMany({
      where: canManage ? {} : { assignments: { some: { employeeId: me?.id || "__none__", returnedAt: null } } },
      orderBy: { createdAt: "desc" },
      include: { assignments: { where: { returnedAt: null }, include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } } }, take: 1 } },
    }),
    canManage ? db.employee.findMany({ where: { status: "ACTIVE" }, orderBy: { firstName: "asc" }, select: { id: true, employeeCode: true, firstName: true, lastName: true } }) : Promise.resolve([]),
  ]);

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">ASSETS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Assets</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{canManage ? "Manage company assets and assignments." : "Assets currently assigned to you."}</p>
        </div>

        {canManage ? <CreateAssetForm /> : null}

        <AssetsTable
          canManage={canManage}
          employees={employees.map((e) => ({ id: e.id, label: `${e.employeeCode} · ${e.firstName} ${e.lastName}` }))}
          rows={assets.map((a) => {
            const asg = a.assignments[0];
            return { id: a.id, name: a.name, code: a.assetCode, category: a.category || "", status: a.status, assignee: asg ? `${asg.employee.employeeCode} · ${asg.employee.firstName} ${asg.employee.lastName}` : "", assignmentId: asg?.id };
          })}
        />
      </div>
    </DashboardShell>
  );
}
