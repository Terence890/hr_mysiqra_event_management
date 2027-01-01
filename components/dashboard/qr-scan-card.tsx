"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { QrCodeIcon } from "@hugeicons/core-free-icons";
import { checkInAction, checkOutAction } from "@/app/actions/attendance";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  isCheckedIn: boolean;
  isCheckedOut: boolean;
};

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Geolocation is not supported on this device."));
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  });
}

export function QrScanCard({ isCheckedIn, isCheckedOut }: Props) {
  const router = useRouter();
  const regionId = "qr-reader-region";
  const scannerRef = useRef<any>(null);
  const busyRef = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const nextAction = !isCheckedIn ? "in" : !isCheckedOut ? "out" : "done";
  const actionLabel = nextAction === "in" ? "Scan QR & Check in" : nextAction === "out" ? "Scan QR & Check out" : "Attendance complete";

  async function stop() {
    try { await scannerRef.current?.stop(); } catch {}
    try { await scannerRef.current?.clear(); } catch {}
    scannerRef.current = null;
    setScanning(false);
  }

  async function submitWithToken(qrToken: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setError(null);
    setMsg("QR detected. Getting your location...");
    try {
      const pos = await getPosition();
      const coords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        qrToken: qrToken.trim(),
      };
      setMsg(nextAction === "out" ? "Checking you out..." : "Checking you in...");
      startTransition(async () => {
        const res = nextAction === "out" ? await checkOutAction(coords) : await checkInAction(coords);
        if (res.ok) {
          setMsg(res.message);
          router.refresh();
        } else {
          setError(res.message);
          setMsg(null);
        }
        busyRef.current = false;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not get your location. Please allow location access.");
      setMsg(null);
      busyRef.current = false;
    }
  }

  async function start() {
    setMsg(null);
    setError(null);
    if (nextAction === "done") return;
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setError("Camera requires HTTPS or localhost. Open the app via https:// or http://localhost:3000, then allow camera permission.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera API not available in this browser. Use HTTPS/localhost or paste QR token manually.");
      return;
    }
    try {
      const mod = await import("html5-qrcode");
      const scanner = new mod.Html5Qrcode(regionId);
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText: string) => {
          const value = decodedText.trim();
          if (!value || busyRef.current) return;
          await stop();
          void submitWithToken(value);
        },
        () => {}
      );
    } catch (e: any) {
      const m = String(e?.message || e || "");
      if (m.toLowerCase().includes("permission") || m.toLowerCase().includes("denied")) {
        setError("Camera permission denied. Allow Camera in browser site settings, then try again.");
      } else if (m.toLowerCase().includes("secure")) {
        setError("Camera requires HTTPS or localhost.");
      } else {
        setError(`Could not start camera scanner (${m || "unknown error"}). You can paste the token manually below.`);
      }
      await stop();
    }
  }

  useEffect(() => { return () => { void stop(); }; }, []);

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading flex items-center gap-2 text-lg font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-gold/10 text-gold-dark dark:text-gold-light"><HugeiconsIcon icon={QrCodeIcon} size={16} /></span>
          Scan office QR
        </CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Scan the office QR and we’ll automatically check you {nextAction === "out" ? "out" : "in"} with your location.</p>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        {error ? <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{error}</div> : null}
        {msg ? <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">{msg}</div> : null}

        <div className="overflow-hidden rounded-xl border border-border/70 bg-background/40">
          <div id={regionId} className="min-h-[220px] w-full" />
        </div>

        <div className="flex flex-wrap gap-2">
          {!scanning ? (
            <Button type="button" onClick={start} disabled={pending || nextAction === "done"} className="rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">
              {pending ? "Processing..." : actionLabel}
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={() => void stop()} className="rounded-xl">Stop scan</Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground">One scan does it: scan office QR to check in, then scan again later to check out (location is verified automatically).</p>
      </CardContent>
    </Card>
  );
}
