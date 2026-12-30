"use client";
import { useActionState } from "react";
import { requestPasswordResetAction, type ResetState } from "@/app/actions/password-reset";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const initial: ResetState = { ok: false };

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5"><CardTitle className="font-heading text-lg font-semibold">Forgot password</CardTitle><p className="mt-1 text-sm text-muted-foreground">Enter your email to receive a reset link.</p></CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="space-y-4">
          <div className="space-y-2"><Label>Email</Label><Input name="email" type="email" required className="h-11 rounded-xl bg-background/60" placeholder="you@company.com" /></div>
          <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Sending..." : "Send reset link"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
