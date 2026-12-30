"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

export type LeaveTypeState = { ok: boolean; message?: string };

export async function saveLeaveTypeAction(_: LeaveTypeState, formData: FormData): Promise<LeaveTypeState> {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER","ADMIN","HR_MANAGER"].includes(user.role)) return { ok: false, message: "No permission." };
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim() || null;
  const annualQuota = Number(formData.get("annualQuota") || 0);
  if (!name) return { ok: false, message: "Name is required." };
  await db.leaveType.upsert({
    where: { name },
    update: { code, annualQuota, isPaid: formData.get("isPaid") === "on", isActive: formData.get("isActive") !== "off" },
    create: { name, code, annualQuota, isPaid: formData.get("isPaid") === "on", isActive: true },
  });
  revalidatePath("/dashboard/settings/leave");
  revalidatePath("/dashboard/leave");
  return { ok: true, message: "Leave type saved." };
}
