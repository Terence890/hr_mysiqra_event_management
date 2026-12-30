import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type OverviewDay = { day: string; present: number; total: number };
type Props = { days: OverviewDay[]; onTime: number; late: number; missingCheckout: number };

export function AttendanceOverview({ days, onTime, late, missingCheckout }: Props) {
  const safeDays = days.length ? days : ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => ({ day: d, present: 0, total: 0 }));
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-border/70 px-5 py-5">
        <div>
          <CardTitle className="font-heading text-lg font-semibold text-foreground">Attendance overview</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Last 7 days presence (QR + GPS verified)</p>
        </div>
        <Badge className="rounded-lg border border-gold/20 bg-gold/10 px-2.5 py-1 text-[11px] font-medium text-gold-dark hover:bg-gold/10 dark:text-gold-light">Last 7 days</Badge>
      </CardHeader>
      <CardContent className="p-5">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          <div className="flex h-[220px] items-end gap-3 sm:gap-5">
            {safeDays.map((d, i) => {
              const pct = d.total > 0 ? Math.round((d.present / d.total) * 100) : 0;
              const isToday = i === safeDays.length - 1;
              return (
                <div key={`${d.day}-${i}`} className="flex flex-1 flex-col items-center gap-3">
                  <div className="relative flex h-full w-full max-w-[52px] items-end justify-center">
                    <div className="absolute inset-x-0 bottom-0 top-0 rounded-t-xl bg-muted/60" />
                    <div className={cn("relative w-full rounded-t-xl transition-all", isToday ? "bg-linear-to-t from-gold-dark to-gold-light shadow-[0_8px_20px_rgba(212,165,74,0.28)]" : "bg-linear-to-t from-gold/45 to-gold/75")} style={{ height: `${Math.max(pct, d.total > 0 ? 4 : 0)}%` }} title={`${d.present}/${d.total} present`} />
                  </div>
                  <div className="text-center">
                    <p className={cn("text-xs font-medium", isToday ? "text-gold-dark dark:text-gold-light" : "text-muted-foreground")}>{d.day}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{pct}%</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid gap-4 rounded-2xl border border-border/70 bg-background/40 p-4 sm:grid-cols-3 lg:w-[220px] lg:grid-cols-1">
            <div><p className="text-xs text-muted-foreground">On time today</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{onTime}</p><p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">Checked in on time</p></div>
            <div><p className="text-xs text-muted-foreground">Late arrivals</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{late}</p><p className="mt-1 text-xs text-amber-600 dark:text-amber-400">Needs attention</p></div>
            <div><p className="text-xs text-muted-foreground">Missing checkout</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{missingCheckout}</p><p className="mt-1 text-xs text-rose-600 dark:text-rose-400">Review required</p></div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
