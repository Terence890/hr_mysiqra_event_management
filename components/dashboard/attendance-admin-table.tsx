import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = {
  id: string;
  code: string;
  name: string;
  department: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: string;
};

function statusClass(status: string) {
  if (status === "PRESENT") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  if (status === "LATE") return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400";
  if (status === "MISSING_CHECKOUT" || status === "PENDING_REVIEW") return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400";
  if (status === "ON_LEAVE") return "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-400";
  return "border-border bg-muted text-muted-foreground";
}

export function AttendanceAdminTable({ sessions }: { sessions: Row[] }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Today&apos;s attendance (all employees)</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Live records from the database.</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="px-5">Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Check in</TableHead>
                <TableHead>Check out</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead className="px-5 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">No attendance records for today yet.</TableCell></TableRow>
              ) : sessions.map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell className="px-5"><div className="font-medium text-foreground">{row.name}</div><div className="text-xs text-muted-foreground">{row.code}</div></TableCell>
                  <TableCell className="text-muted-foreground">{row.department}</TableCell>
                  <TableCell className="tabular-nums">{row.checkIn}</TableCell>
                  <TableCell className="tabular-nums">{row.checkOut}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{row.hours}</TableCell>
                  <TableCell className="px-5 text-right"><Badge className={`rounded-lg border ${statusClass(row.status)}`}>{row.status.replaceAll("_", " ")}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
