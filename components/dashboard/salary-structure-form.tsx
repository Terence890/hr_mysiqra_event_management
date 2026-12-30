"use client";

import { useActionState } from "react";
import { saveSalaryStructureAction, type SimpleState } from "@/app/actions/payroll";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Opt = { id: string; label: string };
const initial: SimpleState = { ok: false };

export function SalaryStructureForm({ employees }: { employees: Opt[] }) {
  const [state, action, pending] = useActionState(saveSalaryStructureAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Salary structure</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Set monthly/hourly salary for attendance-based payroll.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>Employee</Label>
            <Select name="employeeId" required>
              <SelectTrigger className="w-full"><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent>
                {employees.map((e) => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>CTC monthly (₹)</Label><Input name="ctcMonthly" type="number" step="0.01" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Basic monthly (₹)</Label><Input name="basicMonthly" type="number" step="0.01" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Hourly rate (₹)</Label><Input name="hourlyRate" type="number" step="0.01" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Working days/month</Label><Input name="workingDaysPerMonth" type="number" defaultValue={26} required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Working hours/day</Label><Input name="workingHoursPerDay" type="number" step="0.5" defaultValue={8} required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save salary structure"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
