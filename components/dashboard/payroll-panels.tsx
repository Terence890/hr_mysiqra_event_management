import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Briefcase01Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type PayrollPanelData = { label: string; status: string; net: string; gross: string; incentives: string; deductions: string };
export type DeptPresence = { name: string; present: number; total: number };

export function PayrollSnapshot({ data }: { data?: PayrollPanelData | null }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="font-heading text-lg font-semibold text-foreground">Payroll snapshot</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{data?.label ?? "No payroll run yet"}</p>
          </div>
          <div className="grid size-9 place-items-center rounded-xl bg-gold/10 text-gold ring-1 ring-gold/20"><HugeiconsIcon icon={Wallet01Icon} size={18} /></div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Net payroll</p>
            <p className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground">{data?.net ?? "—"}</p>
          </div>
          <Badge className="rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400">{data?.status ?? "—"}</Badge>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Gross earnings</span><span className="font-medium text-foreground">{data?.gross ?? "—"}</span></div>
          <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Incentives</span><span className="font-medium text-foreground">{data?.incentives ?? "—"}</span></div>
          <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Deductions</span><span className="font-medium text-foreground">{data?.deductions ?? "—"}</span></div>
        </div>
        <Button asChild className="w-full rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark"><Link href="/dashboard/payroll">Review payroll <HugeiconsIcon icon={ArrowRight01Icon} size={16} data-icon="inline-end" /></Link></Button>
      </CardContent>
    </Card>
  );
}

export function DepartmentPresence({ items }: { items: DeptPresence[] }) {
  const rows = items.length ? items : [];
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="font-heading text-lg font-semibold text-foreground">Department presence</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Today&apos;s check-in rate</p>
          </div>
          <div className="grid size-9 place-items-center rounded-xl bg-muted text-muted-foreground ring-1 ring-border/70"><HugeiconsIcon icon={Briefcase01Icon} size={18} /></div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        {rows.length === 0 ? <p className="text-sm text-muted-foreground">No department attendance data yet.</p> : rows.map((dept) => {
          const pct = dept.total > 0 ? Math.round((dept.present / dept.total) * 100) : 0;
          return (
            <div key={dept.name} className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm"><span className="font-medium text-foreground">{dept.name}</span><span className="text-xs tabular-nums text-muted-foreground">{dept.present}/{dept.total}</span></div>
              <div className="h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-gold" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
