import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090B] px-6 text-[#FDF8F0]">
      <div className="w-full max-w-md rounded-2xl border border-[#D4A54A]/20 bg-[#18181B] p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
        <p className="text-xs font-semibold tracking-[0.24em] text-[#D4A54A]">MYSIQRA HRMS</p>
        <h1 className="mt-4 font-[Hind,sans-serif] text-3xl font-semibold">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-[#FDF8F0]/70">
          The page you’re looking for doesn’t exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild className="bg-[#D4A54A] text-[#1A1408] hover:bg-[#C49A3F]">
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
          <Button asChild variant="outline" className="border-[#D4A54A]/30 bg-transparent text-[#FDF8F0] hover:bg-[#D4A54A]/10">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
