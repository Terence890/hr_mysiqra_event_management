import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-gold-dark dark:text-gold-light">MYSIQRA HRMS</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">Create new password</h1>
        </div>
        {token ? <ResetPasswordForm token={token} /> : <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">Reset link is missing or invalid.</div>}
        <p className="text-center text-sm text-muted-foreground"><Link href="/login" className="text-gold underline underline-offset-4">Back to login</Link></p>
      </div>
    </main>
  );
}
