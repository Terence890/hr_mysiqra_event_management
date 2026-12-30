import { assignAssetAction, returnAssetAction } from "@/app/actions/assets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type EmployeeOpt = { id: string; label: string };
export type AssetRow = { id: string; name: string; code: string; category: string; status: string; assignee: string; assignmentId?: string };

export function AssetsTable({ rows, employees, canManage }: { rows: AssetRow[]; employees: EmployeeOpt[]; canManage: boolean }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Assets</CardTitle><p className="mt-1 text-sm text-muted-foreground">Track company assets and assignments.</p></CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Asset</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead>Assigned to</TableHead><TableHead className="px-5 text-right">Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 ? <TableRow><TableCell colSpan={5} className="px-5 py-10 text-center text-sm text-muted-foreground">No assets yet.</TableCell></TableRow> : rows.map((a) => (
                <TableRow key={a.id} className="border-border/60">
                  <TableCell className="px-5"><p className="font-medium text-foreground">{a.name}</p><p className="text-xs text-muted-foreground">{a.code}</p></TableCell>
                  <TableCell className="text-muted-foreground">{a.category || "—"}</TableCell>
                  <TableCell><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{a.status}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{a.assignee || "—"}</TableCell>
                  <TableCell className="px-5 text-right">
                    {canManage ? (
                      a.status === "ASSIGNED" && a.assignmentId ? (
                        <form action={returnAssetAction} className="flex justify-end"><input type="hidden" name="assignmentId" value={a.assignmentId} /><Button size="sm" variant="outline" className="rounded-lg">Mark returned</Button></form>
                      ) : a.status === "AVAILABLE" ? (
                        <form action={assignAssetAction} className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end">
                          <input type="hidden" name="assetId" value={a.id} />
                          <Select name="employeeId" required>
                            <SelectTrigger size="sm" className="h-9 w-full sm:w-[180px] rounded-lg"><SelectValue placeholder="Assign to..." /></SelectTrigger>
                            <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}</SelectContent>
                          </Select>
                          <Button size="sm" type="submit" className="rounded-lg bg-gold text-[#1A1408] hover:bg-gold-dark">Assign</Button>
                        </form>
                      ) : <span className="text-xs text-muted-foreground">—</span>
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
