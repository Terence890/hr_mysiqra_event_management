import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Reset password | MYSIQRA HRMS" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell
      title="Create a new password"
      subtitle="Choose a strong password to secure your MYSIQRA HRMS account."
      footer={<p className="text-sm text-muted-foreground"><Link href="/login" className="text-gold underline underline-offset-4">Back to sign in</Link></p>}
    >
      {token ? <ResetPasswordForm token={token} /> : <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">Reset link is missing or invalid.</div>}
    </AuthShell>
  );
}
