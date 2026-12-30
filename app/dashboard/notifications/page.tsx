import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { AnnouncementForm } from "@/components/dashboard/announcement-form";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/notifications";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function fmt(d: Date) { return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;
  const canManage = ["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role);
  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const [notifications, announcements] = await Promise.all([
    db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 }),
    db.announcement.findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" }, take: 20 }),
  ]);
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">NOTIFICATIONS</p>
            <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Notifications</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Announcements and your in-app notifications.</p>
          </div>
          {unread > 0 ? (
            <form action={markAllNotificationsReadAction}><Button type="submit" variant="outline" className="rounded-xl">Mark all read ({unread})</Button></form>
          ) : null}
        </div>

        {canManage ? <AnnouncementForm /> : null}

        <div className="grid gap-6 xl:grid-cols-2">
          <Card className="border-border/80 bg-card/80 py-0 shadow-none">
            <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">My notifications</CardTitle><p className="mt-1 text-sm text-muted-foreground">Personal and system notifications.</p></CardHeader>
            <CardContent className="p-5 space-y-3">
              {notifications.length === 0 ? <p className="text-sm text-muted-foreground">No notifications yet.</p> : notifications.map((n) => (
                <div key={n.id} className={`rounded-xl border p-4 ${n.isRead ? "border-border/70 bg-background/30" : "border-gold/20 bg-gold/[0.06]"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2"><p className="text-sm font-medium text-foreground">{n.title}</p>{!n.isRead ? <Badge className="rounded-md border border-gold/20 bg-gold/10 text-gold-dark dark:text-gold-light">New</Badge> : null}</div>
                      <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                      <p className="mt-2 text-[11px] text-muted-foreground">{fmt(n.createdAt)}</p>
                    </div>
                    {!n.isRead ? <form action={markNotificationReadAction}><input type="hidden" name="id" value={n.id} /><Button type="submit" size="sm" variant="outline" className="rounded-lg">Read</Button></form> : null}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card/80 py-0 shadow-none">
            <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Announcements</CardTitle><p className="mt-1 text-sm text-muted-foreground">Company-wide announcements.</p></CardHeader>
            <CardContent className="p-5 space-y-3">
              {announcements.length === 0 ? <p className="text-sm text-muted-foreground">No announcements published.</p> : announcements.map((a) => (
                <div key={a.id} className="rounded-xl border border-border/70 bg-background/40 p-4">
                  <p className="text-sm font-medium text-foreground">{a.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">{a.body}</p>
                  <p className="mt-2 text-[11px] text-muted-foreground">{a.publishedAt ? fmt(a.publishedAt) : fmt(a.createdAt)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
