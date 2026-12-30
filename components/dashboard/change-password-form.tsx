"use client";
import { useActionState } from "react";
import { changePasswordAction, type PasswordState } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: PasswordState = { ok: false };

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Change password</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Update your account password.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><Label>Current password</Label><Input name="currentPassword" type="password" required className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>New password</Label><Input name="newPassword" type="password" required minLength={8} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="space-y-2"><Label>Confirm new password</Label><Input name="confirmPassword" type="password" required minLength={8} className="h-11 rounded-xl bg-background/60" /></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Updating..." : "Update password"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}
