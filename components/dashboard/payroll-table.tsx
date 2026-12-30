import { approveIncentiveAction } from "@/app/actions/payroll";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type IncentiveRow = { id: string; employee: string; title: string; amount: number; status: string };
type Run = {
  id: string; label: string; status: string;
  totalGross: unknown; totalNet: unknown; totalIncentives: unknown;
  items: Array<{
    id: string; presentDays: unknown; payableHours: unknown; hourlyRate: unknown;
    grossEarning: unknown; incentiveAmount: unknown; netPay: unknown;
    employee: { employeeCode: string; firstName: string; lastName: string };
  }>;
};

function money(v: unknown) { return `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`; }

export function PayrollTable({ runs, pendingIncentives, canApproveIncentive }: { runs: Run[]; pendingIncentives: IncentiveRow[]; canApproveIncentive: boolean }) {
  return (
    <div className="space-y-6">
      <Card className="border-border/80 bg-card/80 py-0 shadow-none">
        <CardHeader className="border-b border-border/70 px-5 py-5">
          <CardTitle className="font-heading text-lg font-semibold">Pending incentives</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Approve incentives before generating payroll for accurate totals.</p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Employee</TableHead><TableHead>Title</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead className="px-5 text-right">Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {pendingIncentives.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="px-5 py-8 text-center text-sm text-muted-foreground">No pending incentives.</TableCell></TableRow>
                ) : pendingIncentives.map((i) => (
                  <TableRow key={i.id} className="border-border/60">
                    <TableCell className="px-5 font-medium text-foreground">{i.employee}</TableCell>
                    <TableCell className="text-muted-foreground">{i.title}</TableCell>
                    <TableCell className="text-muted-foreground">{money(i.amount)}</TableCell>
                    <TableCell><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{i.status}</Badge></TableCell>
                    <TableCell className="px-5 text-right">
                      {canApproveIncentive ? (
                        <div className="flex justify-end gap-2">
                          <form action={approveIncentiveAction}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="decision" value="APPROVED" /><Button type="submit" size="sm" className="rounded-lg bg-gold text-[#1A1408] hover:bg-gold-dark">Approve</Button></form>
                          <form action={approveIncentiveAction}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="decision" value="REJECTED" /><Button type="submit" size="sm" variant="outline" className="rounded-lg">Reject</Button></form>
                        </div>
                      ) : <span className="text-xs text-muted-foreground">No permission</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {runs.map((run) => (
        <Card key={run.id} className="border-border/80 bg-card/80 py-0 shadow-none">
          <CardHeader className="border-b border-border/70 px-5 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="font-heading text-lg font-semibold">{run.label}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Gross {money(run.totalGross)} · Incentives {money(run.totalIncentives)} · Net {money(run.totalNet)}</p>
              </div>
              <Badge className="rounded-lg border border-gold/20 bg-gold/10 text-gold-dark dark:text-gold-light">{run.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Employee</TableHead><TableHead>Present days</TableHead><TableHead>Payable hrs</TableHead><TableHead>Rate/hr</TableHead><TableHead>Incentive</TableHead><TableHead>Gross</TableHead><TableHead className="px-5">Net</TableHead></TableRow></TableHeader>
                <TableBody>
                  {run.items.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="px-5 py-8 text-center text-sm text-muted-foreground">No payroll items.</TableCell></TableRow>
                  ) : run.items.map((it) => (
                    <TableRow key={it.id} className="border-border/60">
                      <TableCell className="px-5"><p className="font-medium text-foreground">{it.employee.firstName} {it.employee.lastName}</p><p className="text-xs text-muted-foreground">{it.employee.employeeCode}</p></TableCell>
                      <TableCell className="text-muted-foreground">{Number(it.presentDays)}</TableCell>
                      <TableCell className="text-muted-foreground">{Number(it.payableHours)}</TableCell>
                      <TableCell className="text-muted-foreground">{money(it.hourlyRate)}</TableCell>
                      <TableCell className="text-muted-foreground">{money(it.incentiveAmount)}</TableCell>
                      <TableCell className="text-muted-foreground">{money(it.grossEarning)}</TableCell>
                      <TableCell className="px-5 font-medium text-foreground">{money(it.netPay)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ))}
      {runs.length === 0 ? <Card className="border-border/80 bg-card/80 py-0 shadow-none"><CardContent className="p-8 text-center text-sm text-muted-foreground">No payroll runs yet. Generate one above.</CardContent></Card> : null}
    </div>
  );
}
