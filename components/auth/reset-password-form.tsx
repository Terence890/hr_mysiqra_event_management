"use client";
import { useActionState } from "react";
import { resetPasswordAction, type ResetState } from "@/app/actions/password-reset";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const initial: ResetState = { ok: false };

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Set new password</CardTitle><p className="mt-1 text-sm text-muted-foreground">Choose a new password for your account.</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className="mb-4 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{state.message}</div> : null}
        <form action={action} className="space-y-4">
          <input type="hidden" name="token" value={token} />
          <div className="space-y-2"><Label>New password</Label><Input name="password" type="password" required minLength={8} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Confirm password</Label><Input name="confirmPassword" type="password" required minLength={8} className="h-11 rounded-xl bg-background/60" /></div>
          <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Updating..." : "Reset password"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
