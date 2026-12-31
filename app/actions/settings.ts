"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/rbac";
import { createAttendanceQrToken } from "@/lib/attendance/qr";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Office name is required"),
  address: z.string().trim().optional().or(z.literal("")),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  radiusMeters: z.coerce.number().int().min(10).max(2000),
});

export type OfficeSettingsState = { ok: boolean; message?: string; fieldErrors?: Record<string, string[]>; qrDataUrl?: string; qrToken?: string };

export async function saveOfficeLocationAction(_: OfficeSettingsState, formData: FormData): Promise<OfficeSettingsState> {
  try { await requirePermission("settings:write"); } catch { return { ok: false, message: "You do not have permission to update settings." }; }

  const parsed = schema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    address: formData.get("address") || "",
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    radiusMeters: formData.get("radiusMeters"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };

  const data = parsed.data;
  const office = data.id
    ? await db.officeLocation.update({ where: { id: data.id }, data: { name: data.name, address: data.address || null, latitude: data.latitude, longitude: data.longitude, radiusMeters: data.radiusMeters, isActive: true } })
    : await db.officeLocation.create({ data: { name: data.name, address: data.address || null, latitude: data.latitude, longitude: data.longitude, radiusMeters: data.radiusMeters, isActive: true } });

  revalidatePath("/dashboard/settings/attendance");
  return { ok: true, message: "Office location saved." , qrDataUrl: undefined };
}

export async function generateOfficeQrAction(officeLocationId: string, mode: "quick" | "desk" = "quick"): Promise<OfficeSettingsState> {
  try { await requirePermission("settings:read"); } catch { return { ok: false, message: "Unauthorized." }; }
  const ttlSeconds = mode === "desk" ? 60 * 60 * 24 * 365 : 120;
  const token = createAttendanceQrToken(officeLocationId, ttlSeconds);
  const qrDataUrl = await QRCode.toDataURL(token, { width: 320, margin: 1 });
  const label = mode === "desk" ? "Printable desk QR generated (valid for 1 year). Download and keep a physical copy." : "QR generated (valid for 2 minutes).";
  return { ok: true, qrDataUrl, qrToken: token, message: label };
}
