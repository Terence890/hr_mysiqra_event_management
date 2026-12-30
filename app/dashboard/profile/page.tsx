import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { ProfileCard } from "@/components/dashboard/profile-card";
import { ChangePasswordForm } from "@/components/dashboard/change-password-form";
import { BankDetailsForm } from "@/components/dashboard/bank-details-form";

export const dynamic = "force-dynamic";

function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const employee = await db.employee.findFirst({
    where: { OR: [{ userId: user.id }, { workEmail: user.email }] },
    include: { department: true, designation: true, manager: true },
  });

  const name = employee?.displayName || [employee?.firstName, employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = {
    name,
    email: user.email,
    role: user.role,
    roleLabel: ROLE_LABELS[user.role as AppRole] ?? user.role,
    initials: initials(name),
    avatarUrl: employee?.avatarUrl || getDiceBearAvatarUrl({ seed: employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }),
  };

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">MY PROFILE</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Profile</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Your account and employee details.</p>
        </div>
        <ProfileCard user={dashboardUser} employee={employee ? {
          employeeCode: employee.employeeCode,
          firstName: employee.firstName,
          lastName: employee.lastName,
          personalEmail: employee.personalEmail,
          workEmail: employee.workEmail,
          phone: employee.phone,
          department: employee.department?.name ?? null,
          designation: employee.designation?.name ?? null,
          manager: employee.manager?.displayName ?? null,
          status: employee.status,
          dateOfJoining: employee.dateOfJoining.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        } : null} />
        <BankDetailsForm bankName={employee?.bankName} bankAccountName={employee?.bankAccountName} bankAccountNumber={employee?.bankAccountNumber} bankIfsc={employee?.bankIfsc} />
        <ChangePasswordForm />
      </div>
    </DashboardShell>
  );
}



