import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Row = { id: string; name: string; code: string; date: string; daysMissing: number };

export function MissingCheckoutAlert({ rows }: { rows: Row[] }) {
  if (rows.length === 0) return null;
  return (
    <Card className="border-rose-500/20 bg-rose-500/[0.04] py-0 shadow-none">
      <CardHeader className="border-b border-rose-500/10 px-5 py-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="font-heading text-lg font-semibold text-foreground">Missing checkout alerts</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Employees with check-in but no check-out (review required).</p>
          </div>
          <Badge className="rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400">{rows.length}</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/50 px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-foreground">{r.name} <span className="text-muted-foreground">({r.code})</span></p>
                <p className="text-xs text-muted-foreground">Last missing checkout: {r.date}</p>
              </div>
              {r.daysMissing >= 4 ? <Badge className="rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400">4+ days critical</Badge> : <Badge className="rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400">Needs review</Badge>}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
