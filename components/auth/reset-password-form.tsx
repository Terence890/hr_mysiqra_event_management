"use client";
import { useActionState } from "react";
import { resetPasswordAction, type ResetState } from "@/app/actions/password-reset";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const initial: ResetState = { ok: false };

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return (
    <form action={action} className="space-y-5">
      {state.message ? <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{state.message}</div> : null}
      <input type="hidden" name="token" value={token} />
      <div className="space-y-2"><Label htmlFor="password" className="text-sm font-medium text-foreground">New password</Label><Input id="password" name="password" type="password" required minLength={8} className="h-11 rounded-xl border-border bg-background/60" placeholder="At least 8 characters" /></div>
      <div className="space-y-2"><Label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">Confirm password</Label><Input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} className="h-11 rounded-xl border-border bg-background/60" placeholder="Re-enter password" /></div>
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Updating..." : "Reset password"}</Button>
    </form>
  );
}
