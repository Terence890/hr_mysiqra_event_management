"use client";
import { useActionState } from "react";
import { createAnnouncementAction, type NoticeState } from "@/app/actions/notifications";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
const initial: NoticeState = { ok: false };

export function AnnouncementForm() {
  const [state, action, pending] = useActionState(createAnnouncementAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Publish announcement</CardTitle><p className="mt-1 text-sm text-muted-foreground">Send an in-app announcement to all active users.</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4">
          <div className="space-y-2"><Label>Title</Label><Input name="title" required className="h-11 rounded-xl bg-background/60" placeholder="Announcement title" /></div>
          <div className="space-y-2"><Label>Message</Label><Textarea name="body" required className="min-h-28 rounded-xl bg-background/60" placeholder="Write announcement..." /></div>
          <div><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Publishing..." : "Publish announcement"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
