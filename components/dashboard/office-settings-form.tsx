"use client";

import { useActionState } from "react";
import { saveOfficeLocationAction, type OfficeSettingsState } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Office = { id: string; name: string; address: string; latitude: number; longitude: number; radiusMeters: number } | null;
const initial: OfficeSettingsState = { ok: false };

export function OfficeSettingsForm({ office, canWrite }: { office: Office; canWrite: boolean }) {
  const [state, action, pending] = useActionState(saveOfficeLocationAction, initial);

  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Office location (GPS geofence)</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Set the office coordinates and allowed radius (meters) for attendance verification.</p>
      </CardHeader>
      <CardContent className="p-5">
        {state.message ? <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{state.message}</div> : null}
        <form action={action} className="grid gap-4 md:grid-cols-2">
          <input type="hidden" name="id" defaultValue={office?.id ?? ""} />
          <div className="space-y-2"><Label htmlFor="name">Office name</Label><Input id="name" name="name" defaultValue={office?.name ?? "MYSIQRA Head Office"} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} /></div>
          <div className="space-y-2"><Label htmlFor="radiusMeters">Allowed radius (meters)</Label><Input id="radiusMeters" name="radiusMeters" type="number" min={10} max={2000} defaultValue={office?.radiusMeters ?? 100} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} /></div>
          <div className="space-y-2 md:col-span-2"><Label htmlFor="address">Address</Label><Input id="address" name="address" defaultValue={office?.address ?? ""} className="h-11 rounded-xl bg-background/60" disabled={!canWrite} /></div>
          <div className="space-y-2"><Label htmlFor="latitude">Latitude</Label><Input id="latitude" name="latitude" type="number" step="any" defaultValue={office?.latitude ?? 0} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} /></div>
          <div className="space-y-2"><Label htmlFor="longitude">Longitude</Label><Input id="longitude" name="longitude" type="number" step="any" defaultValue={office?.longitude ?? 0} required className="h-11 rounded-xl bg-background/60" disabled={!canWrite} /></div>
          <div className="md:col-span-2 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!canWrite || pending} className="h-11 rounded-xl bg-gold text-[#1A1408] hover:bg-gold-dark">{pending ? "Saving..." : "Save office location"}</Button>
            <p className="text-xs text-muted-foreground">Tip: use Google Maps to copy exact office latitude/longitude.</p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
