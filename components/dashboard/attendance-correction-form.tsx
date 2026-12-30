"use client";

import { useActionState } from "react";
import { requestAttendanceCorrectionAction, type CorrectionState } from "@/app/actions/attendance-corrections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: CorrectionState = { ok: false };

export function AttendanceCorrectionForm() {
  const [state, action, pending] = useActionState(requestAttendanceCorrectionAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Request attendance correction</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">If you missed check-in/out or have a wrong time, submit a correction for HR/Admin review.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-2"><Label htmlFor="date">Date</Label><Input id="date" name="date" type="date" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="checkInTime">Correct check-in (optional)</Label><Input id="checkInTime" name="checkInTime" type="time" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="checkOutTime">Correct check-out (optional)</Label><Input id="checkOutTime" name="checkOutTime" type="time" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2 xl:col-span-4"><Label htmlFor="reason">Reason</Label><Input id="reason" name="reason" required placeholder="Explain what needs correction" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="xl:col-span-4"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Submitting..." : "Submit correction request"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
