"use client";

import { useActionState, useRef, useState } from "react";
import { saveOfficeLocationAction, type OfficeSettingsState } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Office = { id: string; name: string; address: string; latitude: number; longitude: number; radiusMeters: number } | null;
const initial: OfficeSettingsState = { ok: false };

export function OfficeSettingsForm({ office, canWrite }: { office: Office; canWrite: boolean }) {
  const [state, action, pending] = useActionState(saveOfficeLocationAction, initial);
  const latRef = useRef<HTMLInputElement>(null);
  const lngRef = useRef<HTMLInputElement>(null);
  const [locMsg, setLocMsg] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const useCurrentLocation = () => {
    setLocMsg(null);
    if (!navigator.geolocation) { setLocMsg("Location is not supported on this device/browser."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (latRef.current) latRef.current.value = String(pos.coords.latitude);
        if (lngRef.current) lngRef.current.value = String(pos.coords.longitude);
        setLocMsg("Location captured. Review the values, then save.");
        setLocating(false);
      },
      () => { setLocMsg("Could not get location. Allow location permission or enter coordinates manually."); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Office location (GPS geofence)</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Set where employees can mark attendance. They must be within the allowed radius of this point.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="space-y-5">
          <input type="hidden" name="id" defaultValue={office?.id ?? ""} />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="name">Office name</Label><Input id="name" name="name" defaultValue={office?.name ?? "MYSIQRA Head Office"} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} placeholder="e.g. MYSIQRA Head Office" /><p className="text-xs text-muted-foreground">A friendly name employees will recognize.</p></div>
            <div className="space-y-2"><Label htmlFor="radiusMeters">Allowed radius (meters)</Label><Input id="radiusMeters" name="radiusMeters" type="number" min={10} max={2000} defaultValue={office?.radiusMeters ?? 100} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} /><p className="text-xs text-muted-foreground">Recommended: 50–150m. Too small can cause false rejections.</p></div>
          </div>
          <div className="space-y-2"><Label htmlFor="address">Office address (optional)</Label><Input id="address" name="address" defaultValue={office?.address ?? ""} className="h-11 rounded-xl bg-background/60" disabled={!canWrite} placeholder="Street, city" /></div>

          <div className="rounded-xl border border-border/70 bg-background/30 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-foreground">GPS coordinates</p>
                <p className="mt-1 text-xs text-muted-foreground">Use your current location, or paste coordinates from Google Maps.</p>
              </div>
              <Button type="button" variant="outline" onClick={useCurrentLocation} disabled={!canWrite || locating} className="h-10 rounded-xl">
                {locating ? "Getting location..." : "Use current location"}
              </Button>
            </div>
            {locMsg ? <p className="mt-3 text-xs text-muted-foreground">{locMsg}</p> : null}
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="latitude">Latitude</Label><Input ref={latRef} id="latitude" name="latitude" type="number" step="any" defaultValue={office?.latitude ?? ""} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} placeholder="e.g. 17.385044" /></div>
              <div className="space-y-2"><Label htmlFor="longitude">Longitude</Label><Input ref={lngRef} id="longitude" name="longitude" type="number" step="any" defaultValue={office?.longitude ?? ""} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} placeholder="e.g. 78.486671" /></div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!canWrite || pending} className="h-11 rounded-xl bg-gold px-6 text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save office location"}</Button>
            <p className="text-xs text-muted-foreground">{!canWrite ? "You have view-only access." : "Changes apply to attendance check-in validation."}</p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
