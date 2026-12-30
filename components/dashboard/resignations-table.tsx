import { updateResignationStatusAction } from "@/app/actions/resignation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type ResignationRow = { id: string; employee: string; preferredLastDay: string; notice: number; reason: string; status: string; submittedAt: string };

export function ResignationsTable({ rows, canManage }: { rows: ResignationRow[]; canManage: boolean }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Resignation requests</CardTitle><p className="mt-1 text-sm text-muted-foreground">Track resignation submissions and decisions.</p></CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Employee</TableHead><TableHead>Submitted</TableHead><TableHead>Preferred last day</TableHead><TableHead>Notice</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead><TableHead className="px-5 text-right">Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 ? <TableRow><TableCell colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">No resignation requests.</TableCell></TableRow> : rows.map((r) => (
                <TableRow key={r.id} className="border-border/60">
                  <TableCell className="px-5 font-medium text-foreground">{r.employee}</TableCell>
                  <TableCell className="text-muted-foreground">{r.submittedAt}</TableCell>
                  <TableCell className="text-muted-foreground">{r.preferredLastDay}</TableCell>
                  <TableCell className="text-muted-foreground">{r.notice} days</TableCell>
                  <TableCell className="max-w-[220px] truncate text-muted-foreground">{r.reason}</TableCell>
                  <TableCell><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{r.status}</Badge></TableCell>
                  <TableCell className="px-5 text-right">
                    {canManage ? (
                      <div className="flex justify-end gap-2">
                        {r.status === "SUBMITTED" ? <form action={updateResignationStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="UNDER_REVIEW" /><Button size="sm" variant="outline" className="rounded-lg">Review</Button></form> : null}
                        {["SUBMITTED","UNDER_REVIEW"].includes(r.status) ? <form action={updateResignationStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="APPROVED" /><Button size="sm" className="rounded-lg bg-gold text-[#1A1408] hover:bg-gold-dark">Approve</Button></form> : null}
                        {["SUBMITTED","UNDER_REVIEW"].includes(r.status) ? <form action={updateResignationStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="REJECTED" /><Button size="sm" variant="outline" className="rounded-lg">Reject</Button></form> : null}
                        {r.status === "APPROVED" ? <form action={updateResignationStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="COMPLETED" /><Button size="sm" variant="outline" className="rounded-lg">Complete</Button></form> : null}
                      </div>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
