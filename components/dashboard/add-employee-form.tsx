"use client";

import { useActionState } from "react";
import { createEmployeeAction, type CreateEmployeeState } from "@/app/actions/employees";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const initialState: CreateEmployeeState = { ok: false };

export function AddEmployeeForm() {
  const [state, action, pending] = useActionState(createEmployeeAction, initialState);

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Add employee</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Creates employee + login account and emails credentials to personal email.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? (
          <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>
            <p>{state.message}</p>
            {state.tempPassword ? <p className="mt-1 font-mono text-xs">Temporary password (shown once): {state.tempPassword}</p> : null}
          </div>
        ) : null}

        <form action={action} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-2"><Label htmlFor="firstName">First name</Label><Input id="firstName" name="firstName" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="lastName">Last name</Label><Input id="lastName" name="lastName" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="personalEmail">Personal email (login + credentials)</Label><Input id="personalEmail" name="personalEmail" type="email" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="departmentName">Department</Label><Input id="departmentName" name="departmentName" placeholder="Operations" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="designationName">Designation</Label><Input id="designationName" name="designationName" placeholder="Coordinator" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select name="role" defaultValue="EMPLOYEE">
              <SelectTrigger id="role" className="w-full"><SelectValue placeholder="Select role" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="EMPLOYEE">Employee</SelectItem>
                <SelectItem value="TEAM_MANAGER">Team Manager</SelectItem>
                <SelectItem value="HR_MANAGER">HR Manager</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end sm:col-span-2 xl:col-span-2">
            <Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold px-6 text-[#1A1408] hover:bg-gold-dark">{pending ? "Creating..." : "Create employee & send credentials"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

