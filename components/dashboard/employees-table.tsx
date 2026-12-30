import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type EmployeeRow = {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  personalEmail: string | null;
  workEmail: string | null;
  phone: string | null;
  status: string;
  department?: { name: string } | null;
  designation?: { name: string } | null;
  user: { role: string; email: string } | null;
};

function statusClass(status: string) {
  if (status === "ACTIVE") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  if (status === "ON_LEAVE") return "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-400";
  return "border-border bg-muted text-muted-foreground";
}

export function EmployeesTable({ employees }: { employees: EmployeeRow[] }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Employee directory</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Recent employees in the system.</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="px-5">Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Login email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="px-5 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">No employees yet. Add the first employee above.</TableCell></TableRow>
              ) : employees.map((emp) => (
                <TableRow key={emp.id} className="border-border/60">
                  <TableCell className="px-5 font-medium text-foreground">{emp.employeeCode}</TableCell>
                  <TableCell>
                    <div className="font-medium text-foreground">{emp.firstName} {emp.lastName}</div>
                    <div className="text-xs text-muted-foreground">{emp.designation?.name ?? "—"}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{emp.department?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{emp.user?.email ?? emp.workEmail ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{emp.user?.role ?? "—"}</TableCell>
                  <TableCell className="px-5 text-right">
                    <Badge className={`rounded-lg border ${statusClass(emp.status)}`}>{emp.status}</Badge>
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
