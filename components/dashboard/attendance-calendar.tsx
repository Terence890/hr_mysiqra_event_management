"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type EmployeeOpt = { id: string; name: string; code: string };
type Session = { date: string; status: string; checkIn: string | null; checkOut: string | null; workMinutes: number };

function daysInMonth(year: number, month: number) { return new Date(year, month, 0).getDate(); }
function firstDayOffset(year: number, month: number) { return new Date(year, month - 1, 1).getDay(); } // 0 Sun

function statusMeta(status?: string) {
  switch (status) {
    case "PRESENT": return { label: "Present", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" };
    case "LATE": return { label: "Late", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20" };
    case "HALF_DAY": return { label: "Half day", cls: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/20" };
    case "ON_LEAVE": return { label: "Leave", cls: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/20" };
    case "MISSING_CHECKOUT": return { label: "Missing out", cls: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/20" };
    case "PENDING_REVIEW": return { label: "Review", cls: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-400 border-fuchsia-500/20" };
    case "ABSENT": return { label: "Absent", cls: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20" };
    default: return { label: "—", cls: "bg-transparent text-muted-foreground border-transparent" };
  }
}

export function AttendanceCalendar({
  monthLabel, monthValue, year, month, canReadAll, canManage, employees, selectedEmployeeId, sessions,
}: {
  monthLabel: string; monthValue: string; year: number; month: number; canReadAll: boolean; canManage: boolean;
  employees: EmployeeOpt[]; selectedEmployeeId: string; sessions: Session[];
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const byDate = new Map(sessions.map((s) => [s.date, s]));

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.push(`/dashboard/attendance?${next.toString()}`);
  };

  const totalDays = daysInMonth(year, month);
  const offset = firstDayOffset(year, month);
  const cells: Array<{ day?: number; date?: string }> = [];
  for (let i = 0; i < offset; i++) cells.push({});
  for (let d = 1; d <= totalDays; d++) {
    const date = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, date });
  }

  const present = sessions.filter((s) => s.status === "PRESENT" || s.status === "LATE").length;
  const leave = sessions.filter((s) => s.status === "ON_LEAVE").length;
  const missing = sessions.filter((s) => s.status === "MISSING_CHECKOUT").length;
  const totalMinutes = sessions.reduce((a, s) => a + (s.workMinutes || 0), 0);

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="flex flex-col gap-4 border-b border-border/70 px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <CardTitle className="font-heading text-lg font-semibold">Attendance calendar</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">{monthLabel} · {canReadAll ? "Admin/HR view" : "My attendance"}</p>
        </div>
                <div className="flex flex-wrap items-center gap-2">
          {canReadAll ? (
            <Select value={selectedEmployeeId} onValueChange={(v) => setParam("employeeId", v)}>
              <SelectTrigger size="sm" className="h-9 w-[220px] rounded-xl">
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((e) => <SelectItem key={e.id} value={e.id}>{e.code} · {e.name}</SelectItem>)}
              </SelectContent>
            </Select>
          ) : null}
          <input type="month" value={monthValue} onChange={(e) => setParam("month", e.target.value)} className="h-9 rounded-xl border border-input bg-background/60 px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30" />
        </div>
      </CardHeader>
      <CardContent className="p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">Present: {present}</Badge>
          <Badge className="rounded-lg border border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-400">Leave: {leave}</Badge>
          <Badge className="rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400">Missing checkout: {missing}</Badge>
          <Badge className="rounded-lg border border-gold/20 bg-gold/10 text-gold-dark dark:text-gold-light">Hours: {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</Badge>
          {canManage ? <Badge className="rounded-lg border border-border bg-muted text-muted-foreground">Can review/approve</Badge> : null}
        </div>

        <p className="mb-3 text-xs text-muted-foreground md:hidden">Swipe left/right to view full calendar.</p>
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <div className="min-w-[640px] sm:min-w-[720px]">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-muted-foreground sm:gap-2 sm:text-xs">
              {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => <div key={d} className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {cells.map((cell, idx) => {
                const s = cell.date ? byDate.get(cell.date) : undefined;
                const meta = statusMeta(s?.status);
                return (
                  <div key={idx} className={`min-h-[76px] rounded-xl border p-1.5 text-left sm:min-h-[88px] sm:p-2 ${cell.day ? "border-border/70 bg-background/40" : "border-transparent bg-transparent"}`}>
                    {cell.day ? (
                      <>
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-[11px] font-medium text-foreground sm:text-xs">{cell.day}</span>
                          {s ? <span className={`hidden rounded-md border px-1.5 py-0.5 text-[9px] sm:inline-flex ${meta.cls}`}>{meta.label}</span> : null}
                        </div>
                        {s ? (
                          <>
                            <span className={`mt-1 inline-flex rounded-md border px-1 py-0.5 text-[9px] sm:hidden ${meta.cls}`}>{meta.label}</span>
                            <div className="mt-2 space-y-1 text-[10px] text-muted-foreground">
                              <div>In: {s.checkIn ?? "—"}</div>
                              <div>Out: {s.checkOut ?? "—"}</div>
                            </div>
                          </>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


