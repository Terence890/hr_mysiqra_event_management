import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { OfficeSettingsForm } from "@/components/dashboard/office-settings-form";
import { OfficeQrPanel } from "@/components/dashboard/office-qr-panel";
import { Card, CardContent } from "@/components/ui/card";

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

  const tips = [
    { title: "1. Set office location", text: "Save the office GPS and radius so check-ins work only near the office." },
    { title: "2. Generate QR when needed", text: "Create a 2-minute QR token for employees to verify attendance." },
    { title: "3. Set rules & holidays", text: "Configure workdays, grace time, and holidays for accurate attendance." },
  ];

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
            <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Attendance settings</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">Set up office location, QR check-in, and related rules in one place. Simple for admins, clear for employees.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <Link href="/dashboard/settings" className="rounded-xl border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground hover:text-foreground">All settings</Link>
            <Link href="/dashboard/settings/rules" className="rounded-xl border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground hover:text-foreground">Rules & Holidays</Link>
            <Link href="/dashboard/settings/system" className="rounded-xl border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground hover:text-foreground">Cron / System</Link>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {tips.map((t) => (
            <Card key={t.title} className="border-border/80 bg-card/80 py-0 shadow-none">
              <CardContent className="p-4">
                <p className="text-sm font-medium text-foreground">{t.title}</p>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{t.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="rounded-2xl border border-border/70 bg-background/30 p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex size-2 rounded-full bg-gold" />
            <p className="text-sm font-medium text-foreground">Current office</p>
            <span className="text-xs text-muted-foreground">{office ? `${office.name} · ${office.radiusMeters}m radius` : "No office location saved yet"}</span>
          </div>
          <OfficeSettingsForm key={office ? `${office.id}-${office.updatedAt?.toISOString?.() ?? ""}` : "new"} canWrite={canWrite} office={office ? { id: office.id, name: office.name, address: office.address ?? "", latitude: Number(office.latitude), longitude: Number(office.longitude), radiusMeters: office.radiusMeters } : null} />
        </div>

        {office ? <OfficeQrPanel officeId={office.id} officeName={office.name} /> : (
          <Card className="border-dashed border-border/80 bg-card/60 py-0 shadow-none"><CardContent className="p-5 text-sm text-muted-foreground">Save an office location first, then you can generate the office QR code for attendance.</CardContent></Card>
        )}
      </div>
    </DashboardShell>
  );
}
