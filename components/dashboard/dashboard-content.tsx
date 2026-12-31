import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { StatsCards } from "./stats-cards";
import { AttendanceOverview, type OverviewDay } from "./attendance-overview";
import { PendingActions } from "./pending-actions";
import { AttendanceTable } from "./attendance-table";
import { PayrollSnapshot, DepartmentPresence, type DeptPresence, type PayrollPanelData } from "./payroll-panels";
import { attendanceRows as defaultAttendanceRows, pendingActions as defaultPendingActions, stats as defaultStats } from "./data";
import type { AttendanceRow, DashboardUser, PendingAction, Stat } from "./types";

type Props = { user: DashboardUser; stats?: Stat[]; attendanceRows?: AttendanceRow[]; pendingActions?: PendingAction[]; overviewDays?: OverviewDay[]; overviewMeta?: { onTime: number; late: number; missingCheckout: number }; payroll?: PayrollPanelData | null; departments?: DeptPresence[] };

function getGreeting() {
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardContent({ user, stats, attendanceRows, pendingActions, overviewDays, overviewMeta, payroll, departments }: Props) {
  const isAdminView = ["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role);
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/8 px-3 py-1 text-[11px] font-medium tracking-wide text-gold-dark dark:text-gold-light"><span className="size-1.5 rounded-full bg-gold" />{user.roleLabel.toUpperCase()}</div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{getGreeting()}, <span className="text-gold">{user.name.split(" ")[0]}</span></h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">{isAdminView ? "Here's what's happening across MYSIQRA today. Attendance, payroll, and people operations at a glance." : "Track your attendance, working hours, leaves, and payroll in one place."}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="rounded-xl border-border bg-card/70 text-foreground hover:bg-accent hover:text-foreground"><Link href="/dashboard/attendance"><HugeiconsIcon icon={Calendar03Icon} size={16} data-icon="inline-start" />{isAdminView ? "Attendance" : "My attendance"}</Link></Button>
          {isAdminView ? (
            <Button asChild className="rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark shadow-[0_8px_20px_rgba(212,165,74,0.22)]"><Link href="/dashboard/employees"><HugeiconsIcon icon={Add01Icon} size={16} data-icon="inline-start" />Add employee</Link></Button>
          ) : (
            <Button asChild className="rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark shadow-[0_8px_20px_rgba(212,165,74,0.22)]"><Link href="/dashboard/leave">Apply leave</Link></Button>
          )}
        </div>
      </div>

      <StatsCards items={stats ?? defaultStats} />

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <AttendanceOverview days={overviewDays ?? []} onTime={overviewMeta?.onTime ?? 0} late={overviewMeta?.late ?? 0} missingCheckout={overviewMeta?.missingCheckout ?? 0} />
        <PendingActions items={pendingActions ?? defaultPendingActions} title={isAdminView ? "Pending actions" : "My leave requests"} description={isAdminView ? "Items that need your review" : "Your recent leave requests and status."} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <AttendanceTable rows={attendanceRows ?? defaultAttendanceRows} title={isAdminView ? "Today's attendance" : "My recent attendance"} description={isAdminView ? "Live office check-ins verified by QR and GPS." : "Your recent check-ins and working hours."} />
        <div className="flex flex-col gap-4">
          {isAdminView ? <><PayrollSnapshot data={payroll} /><DepartmentPresence items={departments ?? []} /></> : (
            <div className="rounded-2xl border border-border/80 bg-card/80 p-5">
              <p className="font-heading text-lg font-semibold text-foreground">Quick links</p>
              <p className="mt-1 text-sm text-muted-foreground">Common employee actions.</p>
              <div className="mt-4 grid gap-2">
                <Link href="/dashboard/attendance" className="rounded-xl border border-border/70 bg-background/40 px-4 py-3 text-sm text-foreground hover:border-gold/30">Check in / view attendance</Link>
                <Link href="/dashboard/payroll" className="rounded-xl border border-border/70 bg-background/40 px-4 py-3 text-sm text-foreground hover:border-gold/30">My payroll & payslips</Link>
                <Link href="/dashboard/documents" className="rounded-xl border border-border/70 bg-background/40 px-4 py-3 text-sm text-foreground hover:border-gold/30">My documents</Link>
                <Link href="/dashboard/assets" className="rounded-xl border border-border/70 bg-background/40 px-4 py-3 text-sm text-foreground hover:border-gold/30">My assets</Link>
                <Link href="/dashboard/profile" className="rounded-xl border border-border/70 bg-background/40 px-4 py-3 text-sm text-foreground hover:border-gold/30">My profile</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className="flex flex-col items-start justify-between gap-2 border-t border-border/60 pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center">
        <p>© 2026 MYSIQRA Event Productions · HRMS v2.0</p>
        <p className="flex items-center gap-2"><span className="inline-block size-1.5 rounded-full bg-emerald-500" />System secure · Server-side RBAC enforced</p>
      </footer>
    </div>
  );
}
