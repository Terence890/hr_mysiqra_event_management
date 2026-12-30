"use client";
import { useActionState } from "react";
import { saveLeaveTypeAction, type LeaveTypeState } from "@/app/actions/leave-settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const initial: LeaveTypeState = { ok: false };

export function LeaveTypeForm() {
  const [state, action, pending] = useActionState(saveLeaveTypeAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Add / update leave type</CardTitle><p className="mt-1 text-sm text-muted-foreground">Configure leave types and annual quotas.</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>Name</Label><Input name="name" required placeholder="Casual Leave" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Code</Label><Input name="code" placeholder="CL" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Annual quota (days)</Label><Input name="annualQuota" type="number" min={0} defaultValue={0} className="h-11 rounded-xl bg-background/60" /></div>
          <label className="flex items-center gap-2 text-sm text-muted-foreground sm:pt-8"><input type="checkbox" name="isPaid" defaultChecked className="size-4 accent-[var(--gold)]" /> Paid leave</label>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save leave type"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
