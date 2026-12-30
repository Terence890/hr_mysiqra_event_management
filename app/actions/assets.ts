"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

export type AssetState = { ok: boolean; message?: string };
function canManage(role: string) { return ["FOUNDER","ADMIN","HR_MANAGER"].includes(role); }

export async function createAssetAction(_: AssetState, formData: FormData): Promise<AssetState> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return { ok: false, message: "No permission." };
  const name = String(formData.get("name") || "").trim();
  const assetCode = String(formData.get("assetCode") || "").trim();
  if (!name || !assetCode) return { ok: false, message: "Name and asset code are required." };
  try {
    await db.asset.create({ data: { name, assetCode, category: String(formData.get("category") || "") || null, description: String(formData.get("description") || "") || null, status: "AVAILABLE" } });
  } catch { return { ok: false, message: "Could not create asset (code may already exist)." }; }
  revalidatePath("/dashboard/assets");
  return { ok: true, message: "Asset added." };
}

export async function assignAssetAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return;
  const assetId = String(formData.get("assetId") || "");
  const employeeId = String(formData.get("employeeId") || "");
  if (!assetId || !employeeId) return;
  const asset = await db.asset.findUnique({ where: { id: assetId } });
  if (!asset || asset.status === "ASSIGNED") return;
  await db.$transaction([
    db.assetAssignment.create({ data: { assetId, employeeId, conditionOnAssign: String(formData.get("condition") || "") || null, notes: String(formData.get("notes") || "") || null } }),
    db.asset.update({ where: { id: assetId }, data: { status: "ASSIGNED" } }),
  ]);
  revalidatePath("/dashboard/assets");
}

export async function returnAssetAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return;
  const assignmentId = String(formData.get("assignmentId") || "");
  if (!assignmentId) return;
  const a = await db.assetAssignment.findUnique({ where: { id: assignmentId } });
  if (!a || a.returnedAt) return;
  await db.$transaction([
    db.assetAssignment.update({ where: { id: assignmentId }, data: { returnedAt: new Date(), conditionOnReturn: String(formData.get("condition") || "") || null } }),
    db.asset.update({ where: { id: a.assetId }, data: { status: "AVAILABLE" } }),
  ]);
  revalidatePath("/dashboard/assets");
}
