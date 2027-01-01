"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = { checkedInAt?: string | null; checkedOutAt?: string | null; checkedInAtIso?: string | null; checkedOutAtIso?: string | null; status?: string | null };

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
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="font-heading text-lg font-semibold">My attendance (today)</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">QR scan + GPS verification for check-in and check-out.</p>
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

        <div className="rounded-xl border border-gold/20 bg-gold/5 px-4 py-3 text-sm text-muted-foreground">
          {!checkedInAt
            ? "Use the Scan office QR card to check in. Camera will open and your location will be verified automatically."
            : !checkedOutAt
              ? "Use the Scan office QR card to check out. Scan the office QR again before leaving."
              : "You have completed attendance for today."}
        </div>
        <p className="text-xs text-muted-foreground">QR scan is required for both check-in and check-out. Allow camera and location permissions when prompted.</p>
      </CardContent>
    </Card>
  );
}
