"use client";
import { useActionState } from "react";
import { savePayrollRulesAction, type PayrollRuleState } from "@/app/actions/payroll-rules";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const initial: PayrollRuleState = { ok: false };

export function PayrollRulesForm({ pfPercent, esiPercent, professionalTaxMonthly }: { pfPercent: number; esiPercent: number; professionalTaxMonthly: number }) {
  const [state, action, pending] = useActionState(savePayrollRulesAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Payroll deductions/tax</CardTitle><p className="mt-1 text-sm text-muted-foreground">Applied during payroll generation (simple percentage/flat rules).</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2"><Label>PF %</Label><Input name="pfPercent" type="number" min={0} step="0.01" defaultValue={pfPercent} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>ESI %</Label><Input name="esiPercent" type="number" min={0} step="0.01" defaultValue={esiPercent} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Professional tax (monthly ₹)</Label><Input name="professionalTaxMonthly" type="number" min={0} step="0.01" defaultValue={professionalTaxMonthly} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="sm:col-span-3"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save payroll rules"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
