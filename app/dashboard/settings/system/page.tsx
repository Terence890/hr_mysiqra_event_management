import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function Status({ ok, label, hint }: { ok: boolean; label: string; hint: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/40 px-3 py-3">
      <div><p className="text-sm font-medium text-foreground">{label}</p><p className="mt-0.5 text-xs text-muted-foreground">{hint}</p></div>
      <Badge className={ok ? "rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"}>
        {ok ? "Ready" : "Needs setup"}
      </Badge>
    </div>
  );
}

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
  const smtpOk = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  const r2Ok = !!((process.env.R2_ENDPOINT || process.env.R2_ACCOUNT_ID) && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET_NAME);
  const cronOk = !!process.env.CRON_SECRET;
  const authOk = !!process.env.AUTH_SECRET;

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
            <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">System & automation</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">Check system readiness and manage attendance automation. For other settings, use the settings hub.</p>
          </div>
          <Link href="/dashboard/settings" className="rounded-xl border border-border/80 bg-card/70 px-3 py-2 text-sm text-muted-foreground hover:text-foreground">All settings</Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Employees in system</p><p className="mt-2 font-heading text-2xl font-semibold">{employees}</p></CardContent></Card>
          <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Leave types configured</p><p className="mt-2 font-heading text-2xl font-semibold">{leaveTypes}</p></CardContent></Card>
        </div>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">System status</CardTitle><p className="mt-1 text-sm text-muted-foreground">Quick check. Secret values are never shown.</p></CardHeader>
          <CardContent className="grid gap-3 p-5 sm:grid-cols-2">
            <Status ok={!!process.env.APP_URL} label="App URL" hint="Used for email links and app URL." />
            <Status ok={authOk} label="Auth secret" hint="Required for secure login sessions." />
            <Status ok={!!process.env.DATABASE_URL} label="Database" hint="PostgreSQL connection." />
            <Status ok={cronOk} label="Cron secret" hint="Protects the attendance automation endpoint." />
            <Status ok={smtpOk} label="Email (SMTP)" hint="Sends password/reset/leave/resignation emails." />
            <Status ok={r2Ok} label="File storage (R2)" hint="Stores avatars, documents, and payslips." />
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Attendance automation (cron)</CardTitle><p className="mt-1 text-sm text-muted-foreground">Run daily after office hours. It marks absent/on-leave and flags missing checkouts (skips weekends/holidays).</p></CardHeader>
          <CardContent className="space-y-4 p-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-background/40 p-3"><p className="text-xs text-muted-foreground">When to run</p><p className="mt-1 font-medium text-foreground">Every working day, after office close (e.g. 6:30 PM)</p></div>
              <div className="rounded-xl border border-border/70 bg-background/40 p-3"><p className="text-xs text-muted-foreground">What it does</p><p className="mt-1 font-medium text-foreground">Auto-marks absent/on-leave + missing checkout alerts</p></div>
            </div>
            <div><p className="text-muted-foreground">Endpoint</p><p className="mt-1 break-all rounded-lg border border-border/70 bg-background/40 px-3 py-2 font-mono text-xs text-foreground">{cronUrl}</p></div>
            <div><p className="text-muted-foreground">Authorization header</p><p className="mt-1 break-all rounded-lg border border-border/70 bg-background/40 px-3 py-2 font-mono text-xs text-foreground">Authorization: Bearer &lt;CRON_SECRET&gt;</p><p className="mt-1 text-xs text-muted-foreground">You can also pass <code className="rounded bg-muted px-1 py-0.5">?secret=</code> for simple schedulers.</p></div>
            <div><p className="text-muted-foreground">Example (Linux cron)</p><p className="mt-1 break-all rounded-lg border border-border/70 bg-background/40 px-3 py-2 font-mono text-xs text-foreground">30 18 * * * curl -H &quot;Authorization: Bearer $CRON_SECRET&quot; {cronUrl}</p></div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

