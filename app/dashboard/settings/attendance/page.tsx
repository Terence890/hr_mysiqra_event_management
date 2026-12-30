import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { OfficeSettingsForm } from "@/components/dashboard/office-settings-form";
import { OfficeQrPanel } from "@/components/dashboard/office-qr-panel";

export const dynamic = "force-dynamic";

function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function AttendanceSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role as AppRole, "settings:read")) redirect("/dashboard");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[user.role as AppRole] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const office = await db.officeLocation.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  const canWrite = hasPermission(user.role as AppRole, "settings:write");

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Attendance settings</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Configure office GPS geofence and generate office QR token for attendance verification.</p>
        </div>
        <OfficeSettingsForm canWrite={canWrite} office={office ? { id: office.id, name: office.name, address: office.address ?? "", latitude: Number(office.latitude), longitude: Number(office.longitude), radiusMeters: office.radiusMeters } : null} />
        {office ? <OfficeQrPanel officeId={office.id} officeName={office.name} /> : null}
      </div>
    </DashboardShell>
  );
}


