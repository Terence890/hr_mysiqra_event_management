import { reviewAttendanceCorrectionAction } from "@/app/actions/attendance-corrections";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = { id: string; employee: string; date: string; reason: string; requestedIn: string; requestedOut: string; status: string };

export function AttendanceCorrectionsTable({ rows, canApprove }: { rows: Row[]; canApprove: boolean }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Attendance correction requests</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Employee-submitted corrections {canApprove ? "for HR/Admin review." : "(your requests)."}</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="px-5">Employee</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Requested in</TableHead>
                <TableHead>Requested out</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="px-5 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">No correction requests.</TableCell></TableRow>
              ) : rows.map((r) => (
                <TableRow key={r.id} className="border-border/60">
                  <TableCell className="px-5 font-medium text-foreground">{r.employee}</TableCell>
                  <TableCell className="text-muted-foreground">{r.date}</TableCell>
                  <TableCell className="text-muted-foreground">{r.requestedIn}</TableCell>
                  <TableCell className="text-muted-foreground">{r.requestedOut}</TableCell>
                  <TableCell className="max-w-[240px] truncate text-muted-foreground">{r.reason}</TableCell>
                  <TableCell><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{r.status}</Badge></TableCell>
                  <TableCell className="px-5 text-right">
                    {canApprove && r.status === "PENDING" ? (
                      <div className="flex justify-end gap-2">
                        <form action={reviewAttendanceCorrectionAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="APPROVED" /><Button type="submit" size="sm" className="rounded-lg bg-gold text-[#1A1408] hover:bg-gold-dark">Approve</Button></form>
                        <form action={reviewAttendanceCorrectionAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="REJECTED" /><Button type="submit" size="sm" variant="outline" className="rounded-lg">Reject</Button></form>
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
