"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function QrScanCard() {
  const router = useRouter();
  const regionId = "qr-reader-region";
  const scannerRef = useRef<any>(null);
  const [token, setToken] = useState("");
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function stop() {
    try { await scannerRef.current?.stop(); } catch {}
    try { await scannerRef.current?.clear(); } catch {}
    scannerRef.current = null;
    setScanning(false);
  }

  async function start() {
    setMsg(null);
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setMsg("Camera requires HTTPS or localhost. Open the app via https:// (ngrok) or http://localhost:3000, then allow camera permission.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMsg("Camera API not available in this browser. Use HTTPS/localhost or paste QR token manually.");
      return;
    }
    try {
      const mod = await import("html5-qrcode");
      const Html5Qrcode = mod.Html5Qrcode;
      const scanner = new Html5Qrcode(regionId);
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText: string) => {
          setToken(decodedText);
          setMsg("QR detected. Token filled.");
          await stop();
        },
        () => {}
      );
    } catch (e: any) {
      const m = String(e?.message || e || "");
      if (m.toLowerCase().includes("permission") || m.toLowerCase().includes("denied")) {
        setMsg("Camera permission denied. Click the lock/site settings icon in browser and allow Camera, then try again.");
      } else if (m.toLowerCase().includes("secure")) {
        setMsg("Camera requires HTTPS or localhost. Use ngrok HTTPS URL or localhost.");
      } else {
        setMsg(`Could not start camera scanner (${m || "unknown error"}). You can paste token manually.`);
      }
      await stop();
    }
  }

  function applyToken() {
    const t = token.trim();
    if (!t) return;
    startTransition(() => {
      const url = new URL(window.location.href);
      url.searchParams.set("qr", t);
      router.push(url.pathname + "?" + url.searchParams.toString());
      router.refresh();
    });
  }

  useEffect(() => { return () => { void stop(); }; }, []);

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Scan office QR</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Scan office QR with camera or paste token. Token is used during check-in.</p>
      </CardHeader>
      <CardContent className="p-5 space-y-4">
        {msg ? <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">{msg}</div> : null}
        <div className="overflow-hidden rounded-xl border border-border/70 bg-background/40">
          <div id={regionId} className="min-h-[220px] w-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          {!scanning ? <Button type="button" onClick={start} className="rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">Start camera scan</Button> : <Button type="button" variant="outline" onClick={() => void stop()} className="rounded-xl">Stop scan</Button>}
          <Button type="button" variant="outline" onClick={applyToken} disabled={pending || !token.trim()} className="rounded-xl">Use token</Button>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">QR token</label>
          <Input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste scanned token here" className="h-11 rounded-xl bg-background/60" />
          <p className="text-xs text-muted-foreground">After scanning, click “Use token” then press Check in.</p>
        </div>
      </CardContent>
    </Card>
  );
}


