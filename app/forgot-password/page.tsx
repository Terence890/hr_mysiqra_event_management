import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-gold-dark dark:text-gold-light">MYSIQRA HRMS</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">Reset password</h1>
        </div>
        <ForgotPasswordForm />
        <p className="text-center text-sm text-muted-foreground"><Link href="/login" className="text-gold underline underline-offset-4">Back to login</Link></p>
      </div>
    </main>
  );
}
