"use client";
import { useActionState } from "react";
import { saveAttendanceRulesAction, addHolidayAction, type RuleState } from "@/app/actions/attendance-rules";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: RuleState = { ok: false };

export function AttendanceRulesForm({ workStartHour, workStartMinute, lateAfterMinutes, halfDayMinutes, weekendDays }: { workStartHour: number; workStartMinute: number; lateAfterMinutes: number; halfDayMinutes: number; weekendDays: string }) {
  const [state, action, pending] = useActionState(saveAttendanceRulesAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Attendance rules</CardTitle><p className="mt-1 text-sm text-muted-foreground">Work start, late/half-day, and weekend rules.</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2"><Label>Work start hour (0-23)</Label><Input name="workStartHour" type="number" min={0} max={23} defaultValue={workStartHour} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Work start minute</Label><Input name="workStartMinute" type="number" min={0} max={59} defaultValue={workStartMinute} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Late after (minutes)</Label><Input name="lateAfterMinutes" type="number" min={0} defaultValue={lateAfterMinutes} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Half-day under (minutes)</Label><Input name="halfDayMinutes" type="number" min={60} defaultValue={halfDayMinutes} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2 sm:col-span-2"><Label>Weekend days (0=Sun..6=Sat, comma separated)</Label><Input name="weekendDays" defaultValue={weekendDays} placeholder="0" className="h-11 rounded-xl bg-background/60" /></div>
          <div className="sm:col-span-3"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save rules"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}

export function HolidayForm() {
  const [state, action, pending] = useActionState(addHolidayAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Add holiday</CardTitle><p className="mt-1 text-sm text-muted-foreground">Holidays are skipped by auto-absent cron.</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>Holiday name</Label><Input name="name" required className="h-11 rounded-xl bg-background/60" placeholder="New Year" /></div>
          <div className="space-y-2"><Label>Date</Label><Input name="date" type="date" required className="h-11 rounded-xl bg-background/60" /></div>
          <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" name="isOptional" className="size-4 accent-[var(--gold)]" /> Optional holiday</label>
          <div className="flex items-end"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Adding..." : "Add holiday"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
