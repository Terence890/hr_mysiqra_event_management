"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";
import { uploadToR2, makeR2Key } from "@/lib/r2";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

export type AvatarState = { ok: boolean; message?: string };
export type PasswordState = { ok: boolean; message?: string };

export async function uploadAvatarAction(_: AvatarState, formData: FormData): Promise<AvatarState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized." };

  const file = formData.get("avatar");
  if (!(file instanceof File) || !file.size) return { ok: false, message: "Please select an image." };
  if (!file.type.startsWith("image/")) return { ok: false, message: "Only image files are allowed." };
  if (file.size > 2 * 1024 * 1024) return { ok: false, message: "Image must be 2MB or less." };

  const employee = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  if (!employee) return { ok: false, message: "Employee profile not found." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const key = makeR2Key(["avatars", employee.id, `${Date.now()}.${ext || "jpg"}`]);

  try {
    const uploaded = await uploadToR2({ key, body: bytes, contentType: file.type, cacheControl: "public, max-age=31536000" });
    await db.employee.update({ where: { id: employee.id }, data: { avatarUrl: uploaded.url ?? uploaded.key } });
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Upload failed. Check R2 configuration." };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { ok: true, message: "Profile photo updated." };
}

export async function changePasswordAction(_: PasswordState, formData: FormData): Promise<PasswordState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized." };
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  if (!currentPassword || !newPassword) return { ok: false, message: "All password fields are required." };
  if (newPassword.length < 8) return { ok: false, message: "New password must be at least 8 characters." };
  if (newPassword !== confirmPassword) return { ok: false, message: "Passwords do not match." };

  const dbUser = await db.user.findUnique({ where: { id: user.id } });
  if (!dbUser) return { ok: false, message: "User not found." };
  const ok = await verifyPassword(currentPassword, dbUser.passwordHash);
  if (!ok) return { ok: false, message: "Current password is incorrect." };

  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(newPassword) } });
  return { ok: true, message: "Password updated successfully." };
}


export type BankState = { ok: boolean; message?: string };
export async function updateBankDetailsAction(_: BankState, formData: FormData): Promise<BankState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized." };
  const employee = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  if (!employee) return { ok: false, message: "Employee profile not found." };
  const bankName = String(formData.get("bankName") || "").trim() || null;
  const bankAccountName = String(formData.get("bankAccountName") || "").trim() || null;
  const bankAccountNumber = String(formData.get("bankAccountNumber") || "").trim() || null;
  const bankIfsc = String(formData.get("bankIfsc") || "").trim() || null;
  await db.employee.update({ where: { id: employee.id }, data: { bankName, bankAccountName, bankAccountNumber, bankIfsc } });
  revalidatePath("/dashboard/profile");
  return { ok: true, message: "Bank details saved." };
}
