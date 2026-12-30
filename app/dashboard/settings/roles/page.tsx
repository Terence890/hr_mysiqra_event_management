import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, ROLE_PERMISSIONS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

const roles: AppRole[] = ["FOUNDER", "ADMIN", "HR_MANAGER", "TEAM_MANAGER", "EMPLOYEE"];

export default async function RolesSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["FOUNDER", "ADMIN"].includes(user.role)) redirect("/dashboard");
  const role = user.role as AppRole;
  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const counts = await db.user.groupBy({ by: ["role"], _count: { role: true } });

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Roles & Permissions</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Current RBAC matrix (code-based). Use this as the access reference.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {roles.map((r) => (
            <Card key={r} className="border-border/80 bg-card/80 py-0 shadow-none">
              <CardContent className="p-5">
                <p className="text-sm font-medium text-foreground">{ROLE_LABELS[r]}</p>
                <p className="mt-2 font-heading text-2xl font-semibold">{counts.find((c) => c.role === r)?._count.role ?? 0}</p>
                <p className="mt-1 text-xs text-muted-foreground">{ROLE_PERMISSIONS[r].length} permissions</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Permission matrix</CardTitle></CardHeader>
          <CardContent className="p-5 space-y-4">
            {roles.map((r) => (
              <div key={r} className="rounded-xl border border-border/70 bg-background/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-foreground">{ROLE_LABELS[r]}</p>
                  <Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{r}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ROLE_PERMISSIONS[r].map((p) => <span key={p} className="rounded-md border border-gold/15 bg-gold/[0.06] px-2 py-1 text-[11px] text-foreground">{p}</span>)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
