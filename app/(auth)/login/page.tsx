import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in | MYSIQRA HRMS",
  description: "Sign in to MYSIQRA HRMS.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage attendance, payroll, and HR operations."
      footer={
        <p className="text-xs leading-5 text-muted-foreground">
          By signing in, you agree to use this system responsibly. Access is monitored and role-restricted.
        </p>
      }
    >
      <Suspense fallback={<div className="h-64 rounded-xl border border-border/60 bg-background/40" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
