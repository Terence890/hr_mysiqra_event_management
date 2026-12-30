import { redirect } from "next/navigation";
import { getCurrentUser, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { AttendanceRulesForm, HolidayForm } from "@/components/dashboard/attendance-rules-form";
import { deleteHolidayAction } from "@/app/actions/attendance-rules";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function AttendanceRulesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role)) redirect("/dashboard");
  const role = user.role as AppRole;
  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const [setting, holidays] = await Promise.all([
    db.companySetting.findUnique({ where: { key: "attendance_rules" } }),
    db.holiday.findMany({ orderBy: { date: "asc" }, take: 100 }),
  ]);
  const rules = (setting?.value as any) || {};

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">SETTINGS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Attendance Rules</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Weekend/holiday and late/half-day rules.</p>
        </div>

        <AttendanceRulesForm workStartHour={Number(rules.workStartHour ?? 10)} workStartMinute={Number(rules.workStartMinute ?? 0)} lateAfterMinutes={Number(rules.lateAfterMinutes ?? 15)} halfDayMinutes={Number(rules.halfDayMinutes ?? 240)} weekendDays={Array.isArray(rules.weekendDays) ? rules.weekendDays.join(",") : "0"} />
        <HolidayForm />

        <Card className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Holidays</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Date</TableHead><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead className="px-5 text-right">Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {holidays.length === 0 ? <TableRow><TableCell colSpan={4} className="px-5 py-10 text-center text-sm text-muted-foreground">No holidays added.</TableCell></TableRow> : holidays.map((h) => (
                    <TableRow key={h.id} className="border-border/60">
                      <TableCell className="px-5 text-muted-foreground">{h.date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</TableCell>
                      <TableCell className="font-medium text-foreground">{h.name}</TableCell>
                      <TableCell className="text-muted-foreground">{h.isOptional ? "Optional" : "Holiday"}</TableCell>
                      <TableCell className="px-5 text-right"><form action={deleteHolidayAction}><input type="hidden" name="id" value={h.id} /><Button type="submit" size="sm" variant="outline" className="rounded-lg">Delete</Button></form></TableCell>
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

