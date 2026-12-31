"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, Login01Icon, Logout01Icon, QrCodeIcon } from "@hugeicons/core-free-icons";
import { checkInAction, checkOutAction } from "@/app/actions/attendance";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Props = { checkedInAt?: string | null; checkedOutAt?: string | null; checkedInAtIso?: string | null; checkedOutAtIso?: string | null; status?: string | null };

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Geolocation is not supported on this device."));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  });
}

function formatDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function LiveWorkTime({ checkedInAtIso, checkedOutAtIso }: { checkedInAtIso?: string | null; checkedOutAtIso?: string | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!checkedInAtIso || checkedOutAtIso) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [checkedInAtIso, checkedOutAtIso]);

  if (!checkedInAtIso) {
    return <div><p className="text-xs text-muted-foreground">Working time</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">00:00:00</p><p className="mt-1 text-xs text-muted-foreground">Starts when you check in.</p></div>;
  }
  const start = new Date(checkedInAtIso).getTime();
  const end = checkedOutAtIso ? new Date(checkedOutAtIso).getTime() : now;
  const live = !checkedOutAtIso;
  return (
    <div>
      <div className="flex items-center gap-2">
        <p className="text-xs text-muted-foreground">Working time</p>
        {live ? <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300"><span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />Live</span> : null}
      </div>
      <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-foreground">{formatDuration(end - start)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{live ? "Counting from your check-in time." : "Total time for today."}</p>
    </div>
  );
}

export function AttendanceCheckin({ checkedInAt, checkedOutAt, checkedInAtIso, checkedOutAtIso, status }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState("");
  const [pending, startTransition] = useTransition();

  const run = (kind: "in" | "out") => {
    setMessage(null); setError(null);
    startTransition(async () => {
      try {
        const pos = await getPosition();
        const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy, qrToken: qrToken.trim() || undefined };
        const result = kind === "in" ? await checkInAction(coords) : await checkOutAction(coords);
        if (result.ok) { setMessage(result.message); router.refresh(); } else setError(result.message);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not get your location. Please allow location access.");
      }
    });
  };

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="font-heading text-lg font-semibold">My attendance (today)</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">GPS verification + optional office QR token for stronger verification.</p>
          </div>
          <div className="grid size-9 place-items-center rounded-xl bg-gold/10 text-gold ring-1 ring-gold/20">
            <HugeiconsIcon icon={Location01Icon} size={18} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        <div className="rounded-xl border border-border/70 bg-background/30 p-4">
          <LiveWorkTime checkedInAtIso={checkedInAtIso} checkedOutAtIso={checkedOutAtIso} />
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted-foreground">Status:</span>
          <Badge className="rounded-lg border border-gold/20 bg-gold/10 text-gold-dark dark:text-gold-light">{status || "Not checked in"}</Badge>
          <span className="text-muted-foreground">In:</span><span className="font-medium text-foreground">{checkedInAt || "-"}</span>
          <span className="text-muted-foreground">Out:</span><span className="font-medium text-foreground">{checkedOutAt || "-"}</span>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground flex items-center gap-2"><HugeiconsIcon icon={QrCodeIcon} size={15} /> Office QR token (optional)</label>
          <Input value={qrToken} onChange={(e) => setQrToken(e.target.value)} placeholder="Paste scanned QR token (if provided at office)" className="h-11 rounded-xl bg-background/60" />
        </div>

        {message ? <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">{message}</div> : null}
        {error ? <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{error}</div> : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => run("in")} disabled={pending || !!checkedInAt} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">
            <HugeiconsIcon icon={Login01Icon} size={16} data-icon="inline-start" />
            {pending ? "Please wait..." : "Check in"}
          </Button>
          <Button onClick={() => run("out")} disabled={pending || !checkedInAt || !!checkedOutAt} variant="outline" className="h-11 rounded-xl border-border bg-background/60">
            <HugeiconsIcon icon={Logout01Icon} size={16} data-icon="inline-start" />
            Check out
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">Allow browser location permission when prompted. GPS is validated on the server; QR token (if used) must be a valid non-expired office token.</p>
      </CardContent>
    </Card>
  );
}
