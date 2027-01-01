"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090B] px-6 text-[#FDF8F0]">
      <div className="w-full max-w-md rounded-2xl border border-[#D4A54A]/20 bg-[#18181B] p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
        <p className="text-xs font-semibold tracking-[0.24em] text-[#D4A54A]">MYSIQRA HRMS</p>
        <h1 className="mt-4 font-[Hind,sans-serif] text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-3 text-sm leading-6 text-[#FDF8F0]/70">
          We couldn’t load this page right now. Please try again. If the problem continues, contact your admin.
        </p>
        {error.digest ? (
          <p className="mt-3 text-xs text-[#FDF8F0]/45">Error reference: {error.digest}</p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button onClick={reset} className="bg-[#D4A54A] text-[#1A1408] hover:bg-[#C49A3F]">
            Try again
          </Button>
          <Button asChild variant="outline" className="border-[#D4A54A]/30 bg-transparent text-[#FDF8F0] hover:bg-[#D4A54A]/10">
            <a href="/login">Go to sign in</a>
          </Button>
        </div>
      </div>
    </main>
  );
}
