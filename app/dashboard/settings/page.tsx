import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function Dot({ ok }: { ok: boolean }) {
  return <span className={`inline-flex rounded-lg border px-2 py-1 text-[10px] font-medium ${ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{ok ? "Ready" : "Setup needed"}</span>;
}

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;
  if (!hasPermission(role, "settings:read")) redirect("/dashboard");

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const office = await db.officeLocation.findFirst({ where: { isActive: true }, select: { name: true } });

  const smtpOk = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  const r2Ok = !!((process.env.R2_ENDPOINT || process.env.R2_ACCOUNT_ID) && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET_NAME);
  const cronOk = !!process.env.CRON_SECRET;
  const appOk = !!process.env.APP_URL && !!process.env.AUTH_SECRET && !!process.env.DATABASE_URL;

  const items = [
    { href: "/dashboard/settings/attendance", title: "Attendance setup", desc: "Office GPS location, allowed radius, and office QR check-in.", meta: office ? `Office: ${office.name}` : "Office not set yet", warn: !office },
    { href: "/dashboard/settings/rules", title: "Rules & holidays", desc: "Workdays, grace time, half-day rules, and company holidays.", meta: "Attendance rules" },
    { href: "/dashboard/settings/leave", title: "Leave settings", desc: "Leave types and leave policy settings for the company.", meta: "Leave policy" },
    { href: "/dashboard/settings/payroll", title: "Payroll settings", desc: "Payroll rules, deductions, and tax-related defaults.", meta: "Payroll rules" },
    { href: "/dashboard/settings/roles", title: "Roles & permissions", desc: "See who can access and manage each HRMS module.", meta: "Access control" },
    { href: "/dashboard/settings/system", title: "System & automation", desc: "System status and attendance cron/automation setup.", meta: "Automation" },
  ];

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Company settings</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">All HRMS settings in one place. Pick an area below to configure it.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="group">
              <Card className="h-full border-border/80 bg-card/80 py-0 shadow-none transition-colors group-hover:border-gold/30 group-hover:bg-card">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-heading text-lg font-semibold text-foreground">{item.title}</p>
                    <span className="rounded-lg border border-border/70 bg-background/50 px-2 py-1 text-[10px] font-medium text-muted-foreground">Open</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                  <p className={`mt-4 text-xs font-medium ${item.warn ? "text-amber-600 dark:text-amber-300" : "text-gold-dark dark:text-gold-light"}`}>{item.meta}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5">
            <CardTitle className="font-heading text-lg font-semibold">Integrations & system readiness</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Quick status for the main integrations. Open System & automation for cron details.</p>
          </CardHeader>
          <CardContent className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-border/70 bg-background/40 p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-foreground">App setup</p><Dot ok={appOk} /></div><p className="mt-2 text-xs text-muted-foreground">APP_URL, AUTH_SECRET, DATABASE_URL</p></div>
            <div className="rounded-xl border border-border/70 bg-background/40 p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-foreground">Email (SMTP)</p><Dot ok={smtpOk} /></div><p className="mt-2 text-xs text-muted-foreground">For credentials, reset, leave/resignation emails</p></div>
            <div className="rounded-xl border border-border/70 bg-background/40 p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-foreground">File storage (R2)</p><Dot ok={r2Ok} /></div><p className="mt-2 text-xs text-muted-foreground">For photos, documents, payslips</p></div>
            <div className="rounded-xl border border-border/70 bg-background/40 p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-foreground">Cron secret</p><Dot ok={cronOk} /></div><p className="mt-2 text-xs text-muted-foreground">For attendance automation endpoint</p></div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/70 py-0 shadow-none">
          <CardContent className="p-5">
            <p className="text-sm font-medium text-foreground">Recommended setup order</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">1. Attendance setup → 2. Rules & holidays → 3. Leave settings → 4. Payroll settings → 5. Roles & permissions → 6. System & automation.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

