import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { AddEmployeeForm } from "@/components/dashboard/add-employee-form";
import { EmployeesTable } from "@/components/dashboard/employees-table";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export default async function EmployeesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role as AppRole, "employees:read")) redirect("/dashboard");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[user.role as AppRole] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const employees = await db.employee.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true, employeeCode: true, firstName: true, lastName: true, personalEmail: true, workEmail: true, phone: true, status: true,
      department: { select: { name: true } },
      designation: { select: { name: true } },
      user: { select: { role: true, email: true } },
    },
  });

  const canWrite = hasPermission(user.role as AppRole, "employees:write");
  const canDelete = ["FOUNDER", "ADMIN"].includes(user.role);

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">PEOPLE</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Employees</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Add employees, edit their details, and manage access.</p>
        </div>
        {canWrite ? <AddEmployeeForm /> : null}
        <EmployeesTable employees={employees} canManage={canWrite} canDelete={canDelete} />
      </div>
    </DashboardShell>
  );
}


