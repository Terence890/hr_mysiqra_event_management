import { reviewLeaveRequestAction } from "@/app/actions/leave-approvals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { id: string; employee: string; type: string; start: string; end: string; days: string; status: string; reason: string };

export function LeaveApprovalsTable({ rows }: { rows: Row[] }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Leave requests (team)</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Review pending requests. Approved/rejected requests remain visible here.</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="px-5">Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="px-5 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">No leave requests found.</TableCell></TableRow>
              ) : rows.map((r) => {
                const canAct = ["PENDING", "MANAGER_APPROVED"].includes(r.status);
                return (
                <TableRow key={r.id} className="border-border/60">
                  <TableCell className="px-5 font-medium text-foreground">{r.employee}</TableCell>
                  <TableCell className="text-muted-foreground">{r.type}</TableCell>
                  <TableCell className="text-muted-foreground">{r.start} - {r.end}</TableCell>
                  <TableCell className="text-muted-foreground">{r.days}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-muted-foreground">{r.reason}</TableCell>
                  <TableCell><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{r.status}</Badge></TableCell>
                  <TableCell className="px-5 text-right">
                    {canAct ? (
                      <div className="flex justify-end gap-2">
                        <form action={reviewLeaveRequestAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="APPROVE" /><Button type="submit" size="sm" className="rounded-lg bg-gold text-[#1A1408] hover:bg-gold-dark">Approve</Button></form>
                        <form action={reviewLeaveRequestAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="REJECT" /><Button type="submit" size="sm" variant="outline" className="rounded-lg">Reject</Button></form>
                      </div>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                </TableRow>
              );})}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
