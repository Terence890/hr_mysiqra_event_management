"use client";

import { useActionState, useState } from "react";
import { deleteEmployeeAction, updateEmployeeAction, type ActionResult } from "@/app/actions/employees";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

const initialState: ActionResult = { ok: false };

function statusClass(status: string) {
  if (status === "ACTIVE") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  if (status === "ON_LEAVE") return "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-400";
  return "border-border bg-muted text-muted-foreground";
}

function EditEmployeeDialog({ emp }: { emp: EmployeeRow }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateEmployeeAction, initialState);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" size="sm" className="h-8 rounded-lg">Edit</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit employee</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={emp.id} />
          {state.message ? <div className={`rounded-xl border px-3 py-2 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label>First name</Label><Input name="firstName" defaultValue={emp.firstName} required className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label>Last name</Label><Input name="lastName" defaultValue={emp.lastName} required className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label>Personal email</Label><Input name="personalEmail" type="email" defaultValue={emp.personalEmail ?? ""} required className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label>Work/login email</Label><Input name="workEmail" type="email" defaultValue={emp.workEmail ?? emp.user?.email ?? ""} required className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label>Phone</Label><Input name="phone" defaultValue={emp.phone ?? ""} className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label>Department</Label><Input name="department" defaultValue={emp.department?.name ?? ""} className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label>Designation</Label><Input name="designation" defaultValue={emp.designation?.name ?? ""} className="h-10 rounded-xl" /></div>
            <div className="space-y-2">
              <Label>Role</Label>
              <select name="role" defaultValue={emp.user?.role ?? "EMPLOYEE"} className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                <option value="EMPLOYEE">Employee</option>
                <option value="TEAM_MANAGER">Team Manager</option>
                <option value="HR_MANAGER">HR Manager</option>
                <option value="ADMIN">Admin</option>
                <option value="FOUNDER">Founder</option>
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Status</Label>
              <select name="status" defaultValue={emp.status} className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                <option value="ACTIVE">Active</option>
                <option value="ON_PROBATION">On probation</option>
                <option value="ON_LEAVE">On leave</option>
                <option value="NOTICE_PERIOD">Notice period</option>
                <option value="RESIGNED">Resigned</option>
                <option value="TERMINATED">Terminated</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>Close</Button>
            <Button type="submit" disabled={pending} className="rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save changes"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteEmployeeButton({ emp }: { emp: EmployeeRow }) {
  const [pending, setPending] = useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-8 rounded-lg border-rose-500/30 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
      disabled={pending}
      onClick={async () => {
        if (!confirm(`Delete ${emp.firstName} ${emp.lastName} (${emp.employeeCode})? This cannot be undone.`)) return;
        setPending(true);
        const fd = new FormData();
        fd.set("id", emp.id);
        const res = await deleteEmployeeAction(fd);
        alert(res.message || (res.ok ? "Employee deleted." : "Could not delete employee."));
        setPending(false);
      }}
    >
      {pending ? "..." : "Delete"}
    </Button>
  );
}

export function EmployeesTable({ employees, canManage = false, canDelete = false }: { employees: EmployeeRow[]; canManage?: boolean; canDelete?: boolean }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Employee directory</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Manage employee details and access.</p>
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
                <TableHead>Status</TableHead>
                {canManage ? <TableHead className="px-5 text-right">Actions</TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.length === 0 ? (
                <TableRow><TableCell colSpan={canManage ? 7 : 6} className="px-5 py-10 text-center text-sm text-muted-foreground">No employees yet. Add the first employee above.</TableCell></TableRow>
              ) : employees.map((emp) => (
                <TableRow key={emp.id} className="border-border/60">
                  <TableCell className="px-5 font-medium text-foreground">{emp.employeeCode}</TableCell>
                  <TableCell>
                    <div className="font-medium text-foreground">{emp.firstName} {emp.lastName}</div>
                    <div className="text-xs text-muted-foreground">{emp.designation?.name ?? "-"}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{emp.department?.name ?? "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{emp.user?.email ?? emp.workEmail ?? "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{emp.user?.role ?? "-"}</TableCell>
                  <TableCell>
                    <Badge className={`rounded-lg border ${statusClass(emp.status)}`}>{emp.status}</Badge>
                  </TableCell>
                  {canManage ? (
                    <TableCell className="px-5">
                      <div className="flex justify-end gap-2">
                        <EditEmployeeDialog emp={emp} />
                        {canDelete ? <DeleteEmployeeButton emp={emp} /> : null}
                      </div>
                    </TableCell>
                  ) : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
