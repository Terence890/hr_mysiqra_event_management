import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function SystemSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["FOUNDER", "ADMIN"].includes(user.role)) redirect("/dashboard");
  const role = user.role as AppRole;
  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const [employees, leaveTypes] = await Promise.all([db.employee.count(), db.leaveType.count()]);
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const cronUrl = `${appUrl.replace(/\/$/, "")}/api/cron/attendance`;

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">System Settings</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Deployment/automation setup info. <Link href="/dashboard/settings/attendance" className="text-gold underline underline-offset-4">Attendance</Link> · <Link href="/dashboard/settings/leave" className="text-gold underline underline-offset-4">Leave</Link> · <Link href="/dashboard/settings/rules" className="text-gold underline underline-offset-4">Rules/Holidays</Link> · <Link href="/dashboard/settings/payroll" className="text-gold underline underline-offset-4">Payroll</Link> · <Link href="/dashboard/settings/roles" className="text-gold underline underline-offset-4">Roles</Link></p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Employees</p><p className="mt-2 font-heading text-2xl font-semibold">{employees}</p></CardContent></Card>
          <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Leave types</p><p className="mt-2 font-heading text-2xl font-semibold">{leaveTypes}</p></CardContent></Card>
        </div>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Attendance cron setup</CardTitle><p className="mt-1 text-sm text-muted-foreground">Schedule this endpoint daily after office hours (marks absent/on-leave and flags missing checkouts).</p></CardHeader>
          <CardContent className="p-5 space-y-3 text-sm">
            <div><p className="text-muted-foreground">Endpoint</p><p className="mt-1 break-all font-mono text-xs text-foreground">{cronUrl}</p></div>
            <div><p className="text-muted-foreground">Auth</p><p className="mt-1 text-foreground">Set <code>CRON_SECRET</code> in env and call with header <code>Authorization: Bearer &lt;CRON_SECRET&gt;</code> (or <code>?secret=</code>).</p></div>
            <div><p className="text-muted-foreground">Example cron (Linux)</p><p className="mt-1 font-mono text-xs text-foreground">30 18 * * * curl -H "Authorization: Bearer $CRON_SECRET" {cronUrl}</p></div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Email (Brevo SMTP)</CardTitle><p className="mt-1 text-sm text-muted-foreground">Configure SMTP env vars to enable reset/leave/resignation emails.</p></CardHeader>
          <CardContent className="p-5 text-sm text-muted-foreground space-y-2">
            <p><span className="text-foreground">SMTP_HOST</span>=smtp-relay.brevo.com</p>
            <p><span className="text-foreground">SMTP_PORT</span>=587</p>
            <p><span className="text-foreground">SMTP_USER</span>=your Brevo SMTP login</p>
            <p><span className="text-foreground">SMTP_PASS</span>=your Brevo SMTP key</p>
            <p><span className="text-foreground">SMTP_FROM</span>=MYSIQRA HRMS &lt;no-reply@hr.mysiqra.com&gt;</p>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}



