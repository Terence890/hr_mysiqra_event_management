import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { LeaveTypeForm } from "@/components/dashboard/leave-type-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function LeaveSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role)) redirect("/dashboard");
  const role = user.role as AppRole;
  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };
  const types = await db.leaveType.findMany({ orderBy: { name: "asc" } });

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Leave Settings</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Manage leave types and quotas. <Link href="/dashboard/settings/attendance" className="text-gold underline underline-offset-4">Attendance settings</Link></p>
        </div>
        <LeaveTypeForm />
        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Leave types</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Name</TableHead><TableHead>Code</TableHead><TableHead>Annual quota</TableHead><TableHead>Paid</TableHead><TableHead className="px-5">Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {types.map((t) => (
                    <TableRow key={t.id} className="border-border/60">
                      <TableCell className="px-5 font-medium text-foreground">{t.name}</TableCell>
                      <TableCell className="text-muted-foreground">{t.code || "â€”"}</TableCell>
                      <TableCell className="text-muted-foreground">{t.annualQuota}</TableCell>
                      <TableCell className="text-muted-foreground">{t.isPaid ? "Yes" : "No"}</TableCell>
                      <TableCell className="px-5"><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{t.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

