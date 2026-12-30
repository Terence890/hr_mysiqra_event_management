"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffSlashIcon, Mail01Icon, LockPasswordIcon } from "@hugeicons/core-free-icons";
import { loginAction, type AuthState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthState = { ok: false };

export function LoginForm() {
  const sp = useSearchParams();
  const resetOk = sp.get("reset") === "1";
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {resetOk ? (<div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">Password reset successful. Please sign in.</div>) : null}
      {state.message ? (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {state.message}
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium text-foreground">Work email</Label>
        <div className="relative">
          <HugeiconsIcon icon={Mail01Icon} size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@mysiqra.com"
            required
            className="h-11 rounded-xl border-border bg-background/60 pl-10"
          />
        </div>
        {state.fieldErrors?.email?.[0] ? (
          <p className="text-xs text-rose-600 dark:text-rose-400">{state.fieldErrors.email[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="password" className="text-sm font-medium text-foreground">Password</Label>
          <Link href="/forgot-password" className="text-xs text-gold hover:underline underline-offset-4">Forgot password?</Link>
        </div>
        <div className="relative">
          <HugeiconsIcon icon={LockPasswordIcon} size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            className="h-11 rounded-xl border-border bg-background/60 pl-10 pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <HugeiconsIcon icon={showPassword ? ViewOffSlashIcon : ViewIcon} size={17} />
          </button>
        </div>
        {state.fieldErrors?.password?.[0] ? (
          <p className="text-xs text-rose-600 dark:text-rose-400">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark shadow-[0_8px_20px_rgba(212,165,74,0.2)]"
      >
        {pending ? "Signing in..." : "Sign in"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Access is provided by your Admin/HR team.
      </p>
    </form>
  );
}


