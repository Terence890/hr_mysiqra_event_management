"use client";

import { useState, useTransition } from "react";
import { generateOfficeQrAction } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function OfficeQrPanel({ officeId, officeName }: { officeId: string; officeName: string }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const generate = () => {
    setMessage(null);
    startTransition(async () => {
      const res = await generateOfficeQrAction(officeId);
      if (res.ok && res.qrDataUrl) { setQrDataUrl(res.qrDataUrl); setMessage(res.message ?? "QR generated."); }
      else setMessage(res.message ?? "Failed to generate QR.");
    });
  };

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Office QR (attendance)</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Generate a short-lived QR token for {officeName}. Employees can paste the scanned token in the attendance page.</p>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={generate} disabled={pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Generating..." : "Generate 2-minute QR"}</Button>
          {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
        </div>
        {qrDataUrl ? (
          <div className="inline-flex rounded-2xl border border-gold/20 bg-white p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="Office attendance QR code" className="h-[220px] w-[220px]" />
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-background/40 p-6 text-sm text-muted-foreground">No QR generated yet. Generate one when employees are checking in.</div>
        )}
        <p className="text-xs text-muted-foreground">Current MVP: QR contains a signed, time-limited token (2 min). Next step can add camera scanning and a dedicated scan URL flow.</p>
      </CardContent>
    </Card>
  );
}
