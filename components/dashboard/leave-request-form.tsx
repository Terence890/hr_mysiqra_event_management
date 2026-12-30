"use client";

import { useActionState } from "react";
import { createLeaveRequestAction, type LeaveActionState } from "@/app/actions/leave";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type LeaveTypeOption = { id: string; name: string };
const initial: LeaveActionState = { ok: false };

export function LeaveRequestForm({ leaveTypes }: { leaveTypes: LeaveTypeOption[] }) {
  const [state, action, pending] = useActionState(createLeaveRequestAction, initial);

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Apply for leave</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Submit a leave request (saved to database).</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="leaveTypeId">Leave type</Label>
            <Select name="leaveTypeId" required>
              <SelectTrigger id="leaveTypeId" className="w-full"><SelectValue placeholder="Select leave type" /></SelectTrigger>
              <SelectContent>
                {leaveTypes.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label htmlFor="startDate">Start date</Label><Input id="startDate" name="startDate" type="date" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label htmlFor="endDate">End date</Label><Input id="endDate" name="endDate" type="date" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="reason">Reason</Label><Textarea id="reason" name="reason" required minLength={5} className="min-h-24 rounded-xl bg-background/60" placeholder="Reason for leave..." /></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold px-6 text-[#1A1408] hover:bg-gold-dark">{pending ? "Submitting..." : "Submit leave request"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}

