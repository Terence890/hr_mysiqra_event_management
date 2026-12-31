"use client";
import { useActionState } from "react";
import { requestPasswordResetAction, type ResetState } from "@/app/actions/password-reset";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const initial: ResetState = { ok: false };

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, initial);
  return (
    <form action={action} className="space-y-5">
      {state.message ? <div className={`rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium text-foreground">Work email</Label>
        <Input id="email" name="email" type="email" required className="h-11 rounded-xl border-border bg-background/60" placeholder="you@mysiqra.com" />
      </div>
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Sending..." : "Send reset link"}</Button>
      <p className="text-center text-xs text-muted-foreground">If your account exists, we’ll send a reset link (valid for 30 minutes).</p>
    </form>
  );
}
