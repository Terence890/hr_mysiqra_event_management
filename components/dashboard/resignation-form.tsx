"use client";
import { useActionState } from "react";
import { submitResignationAction, type ResignationState } from "@/app/actions/resignation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initial: ResignationState = { ok: false };

export function ResignationForm() {
  const [state, action, pending] = useActionState(submitResignationAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Submit resignation</CardTitle><p className="mt-1 text-sm text-muted-foreground">Submit your resignation request for HR/Admin review.</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>Preferred last working day</Label><Input name="preferredLastDay" type="date" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Notice period (days)</Label><Input name="noticePeriodDays" type="number" min={0} defaultValue={30} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2 sm:col-span-2"><Label>Reason</Label><Textarea name="reason" required minLength={5} className="min-h-24 rounded-xl bg-background/60" placeholder="Reason for resignation..." /></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Submitting..." : "Submit resignation"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
