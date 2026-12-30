"use client";

import { useActionState } from "react";
import { generatePayrollRunAction, type SimpleState } from "@/app/actions/payroll";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: SimpleState = { ok: false };

export function PayrollRunForm() {
  const [state, action, pending] = useActionState(generatePayrollRunAction, initial);
  const now = new Date();
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Generate payroll run</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Calculates attendance-based earnings + approved incentives for the selected month.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2"><Label>Month</Label><Input name="month" type="number" min={1} max={12} defaultValue={now.getMonth() + 1} required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Year</Label><Input name="year" type="number" min={2024} defaultValue={now.getFullYear()} required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="flex items-end"><Button type="submit" disabled={pending} className="h-11 w-full rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Generating..." : "Generate payroll"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
