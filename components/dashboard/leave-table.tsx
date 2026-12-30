import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { id: string; type: string; start: string; end: string; days: string; status: string; reason: string };

function statusClass(status: string) {
  if (status === "APPROVED") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  if (status === "PENDING" || status === "MANAGER_APPROVED") return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400";
  if (status === "REJECTED") return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400";
  return "border-border bg-muted text-muted-foreground";
}

export function LeaveTable({ rows }: { rows: Row[] }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Leave requests</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Your recent leave requests.</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="px-5">Type</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead className="px-5 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">No leave requests yet.</TableCell></TableRow>
              ) : rows.map((r) => (
                <TableRow key={r.id} className="border-border/60">
                  <TableCell className="px-5 font-medium text-foreground">{r.type}</TableCell>
                  <TableCell className="text-muted-foreground">{r.start}</TableCell>
                  <TableCell className="text-muted-foreground">{r.end}</TableCell>
                  <TableCell className="text-muted-foreground">{r.days}</TableCell>
                  <TableCell className="max-w-[240px] truncate text-muted-foreground">{r.reason}</TableCell>
                  <TableCell className="px-5 text-right"><Badge className={`rounded-lg border ${statusClass(r.status)}`}>{r.status.replaceAll("_", " ")}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
