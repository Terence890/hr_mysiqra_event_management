import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function fmt(d: Date) { return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

export default async function AuditLogsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role)) redirect("/dashboard");
  const role = user.role as AppRole;

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const logs = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { actor: { select: { email: true, role: true } } } });

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">AUDIT LOGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Audit Logs</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">System activity trail (latest 100 records).</p>
        </div>
        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Recent activity</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Time</TableHead><TableHead>Actor</TableHead><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead className="px-5">Summary</TableHead></TableRow></TableHeader>
                <TableBody>
                  {logs.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="px-5 py-10 text-center text-sm text-muted-foreground">No audit logs yet.</TableCell></TableRow>
                  ) : logs.map((l) => (
                    <TableRow key={l.id} className="border-border/60">
                      <TableCell className="px-5 text-muted-foreground whitespace-nowrap">{fmt(l.createdAt)}</TableCell>
                      <TableCell className="text-muted-foreground">{l.actor?.email ?? "System"}{l.actor?.role ? ` (${l.actor.role})` : ""}</TableCell>
                      <TableCell className="font-medium text-foreground">{l.action}</TableCell>
                      <TableCell className="text-muted-foreground">{l.entityType}{l.entityId ? ` · ${l.entityId.slice(0, 8)}` : ""}</TableCell>
                      <TableCell className="px-5 text-muted-foreground">{l.summary ?? "—"}</TableCell>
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
