import { redirect } from "next/navigation";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, Clock01Icon, MoneyBag01Icon, Settings02Icon, ShieldUserIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function Status({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/40 px-4 py-3">
      <span className="text-sm text-foreground">{label}</span>
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${ok ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>
        {ok ? "Ready" : "Needs setup"}
      </span>
    </div>
  );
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

  const sections = [
    {
      title: "Work setup",
      description: "Set up how attendance, leave, and payroll work for your company.",
      items: [
        { href: "/dashboard/settings/attendance", icon: Clock01Icon, title: "Attendance & office location", desc: "Set office location, GPS radius, and QR check-in.", meta: office ? `Office: ${office.name}` : "Add your office location", warn: !office },
        { href: "/dashboard/settings/rules", icon: Calendar03Icon, title: "Work rules & holidays", desc: "Work timing, grace period, half-day rules, and holidays.", meta: "Manage rules" },
        { href: "/dashboard/settings/leave", icon: UserGroupIcon, title: "Leave types", desc: "Create and manage leave types employees can apply for.", meta: "Manage leave" },
        { href: "/dashboard/settings/payroll", icon: MoneyBag01Icon, title: "Payroll settings", desc: "Salary and payroll defaults for your company.", meta: "Manage payroll" },
      ],
    },
    {
      title: "Admin & system",
      description: "Manage access and check system connections.",
      items: [
        { href: "/dashboard/settings/roles", icon: ShieldUserIcon, title: "Roles & access", desc: "See what each role can do in the HRMS.", meta: "View access" },
        { href: "/dashboard/settings/system", icon: Settings02Icon, title: "System & automation", desc: "Check connections and attendance automation setup.", meta: "View system" },
      ],
    },
  ];

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Settings</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">Manage your company setup, access, and system connections in one place.</p>
        </div>

        {sections.map((section) => (
          <section key={section.title} className="space-y-4">
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">{section.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {section.items.map((item) => (
                <Link key={item.href} href={item.href} className="group">
                  <Card className="h-full border-border/80 bg-card/80 py-0 shadow-none transition-all group-hover:border-gold/30 group-hover:bg-card">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold-dark ring-1 ring-gold/15 dark:text-gold-light">
                          <HugeiconsIcon icon={item.icon} size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-heading text-base font-semibold text-foreground">{item.title}</p>
                            <span className="text-xs text-muted-foreground transition-colors group-hover:text-gold-dark dark:group-hover:text-gold-light">Open</span>
                          </div>
                          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                          <p className={`mt-3 text-xs font-medium ${item.warn ? "text-amber-600 dark:text-amber-300" : "text-gold-dark dark:text-gold-light"}`}>{item.meta}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5">
            <CardTitle className="font-heading text-lg font-semibold">System status</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Quick check of important connections.</p>
          </CardHeader>
          <CardContent className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
            <Status ok={appOk} label="App & database" />
            <Status ok={smtpOk} label="Email (SMTP)" />
            <Status ok={r2Ok} label="File storage (R2)" />
            <Status ok={cronOk} label="Automation (cron)" />
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
