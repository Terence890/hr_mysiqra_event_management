"use client";

import { useState, useTransition } from "react";
import { generateOfficeQrAction } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function OfficeQrPanel({ officeId, officeName }: { officeId: string; officeName: string }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [pending, startTransition] = useTransition();
  const [mode, setMode] = useState<"quick" | "desk">("quick");

  const generate = (nextMode: "quick" | "desk") => {
    setMessage(null);
    setMode(nextMode);
    startTransition(async () => {
      const res = await generateOfficeQrAction(officeId, nextMode);
      if (res.ok && res.qrDataUrl) { setQrDataUrl(res.qrDataUrl); setMessage(res.message ?? "QR generated."); setOk(true); }
      else { setMessage(res.message ?? "Failed to generate QR."); setOk(false); }
    });
  };

  const downloadName = `mysiqra-attendance-qr-${officeName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "office"}.png`;

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Office QR code</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Generate a QR for <span className="font-medium text-foreground">{officeName}</span>. Employees can scan it from the Attendance page.</p>
      </CardHeader>
      <CardContent className="p-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-start">
          <div className="space-y-4">
            <div className="rounded-xl border border-border/70 bg-background/30 p-4">
              <p className="text-sm font-medium text-foreground">How to use</p>
              <ol className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                <li><span className="font-medium text-foreground">1.</span> Generate a QR (quick for live use, or desk QR for a physical copy).</li>
                <li><span className="font-medium text-foreground">2.</span> Show it on screen or print/download the desk QR for the office.</li>
                <li><span className="font-medium text-foreground">3.</span> Employees scan it from <span className="text-foreground">Dashboard → Attendance → Scan QR</span>.</li>
              </ol>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => generate("quick")} disabled={pending} className="h-11 rounded-xl bg-gold px-5 text-[#1A1408] hover:bg-gold-dark">
                {pending && mode === "quick" ? "Generating..." : "Generate quick QR (2 min)"}
              </Button>
              <Button onClick={() => generate("desk")} disabled={pending} variant="outline" className="h-11 rounded-xl px-5">
                {pending && mode === "desk" ? "Generating..." : "Generate desk QR (1 year)"}
              </Button>
            </div>
            {qrDataUrl ? (
              <a href={qrDataUrl} download={downloadName} className="inline-flex h-10 items-center rounded-xl border border-border/80 bg-background/60 px-4 text-sm font-medium text-foreground hover:bg-accent">
                Download QR image
              </a>
            ) : null}
            {message ? <div className={`rounded-xl border px-4 py-3 text-sm ${ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{message}</div> : null}
            <p className="text-xs text-muted-foreground">Desk QR is meant for a printed physical copy (valid for 1 year). Quick QR expires in 2 minutes for live check-ins. You can regenerate anytime.</p>
          </div>

          <div className="flex justify-center lg:justify-end">
            {qrDataUrl ? (
              <div className="rounded-2xl border border-gold/20 bg-white p-4 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUrl} alt="Office attendance QR code" className="h-[220px] w-[220px]" />
                <p className="mt-3 text-center text-[11px] font-medium tracking-wide text-[#6b5a2a]">{officeName}</p>
                <p className="mt-1 text-center text-[10px] text-[#8a7a52]">{mode === "desk" ? "Desk QR (long-term)" : "Quick QR (2 min)"}</p>
              </div>
            ) : (
              <div className="flex h-[260px] w-full max-w-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/40 p-6 text-center">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">QR</div>
                <p className="mt-3 text-sm font-medium text-foreground">No QR yet</p>
                <p className="mt-1 text-xs text-muted-foreground">Generate a QR when you’re ready for check-ins.</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
