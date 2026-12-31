import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Forgot password | MYSIQRA HRMS" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your work email and we’ll send you a secure reset link."
      footer={<p className="text-sm text-muted-foreground"><Link href="/login" className="text-gold underline underline-offset-4">Back to sign in</Link></p>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
