"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { hashPassword } from "@/lib/auth/password";
import { createPasswordResetToken, verifyPasswordResetToken } from "@/lib/auth/reset";

export type ResetState = { ok: boolean; message?: string };

export async function requestPasswordResetAction(_: ResetState, formData: FormData): Promise<ResetState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!email) return { ok: false, message: "Email is required." };

  const user = await db.user.findUnique({ where: { email } });
  // Always return success message to avoid account enumeration
  if (!user || user.status !== "ACTIVE") return { ok: true, message: "If the account exists, a reset link has been sent." };

  const { token } = await createPasswordResetToken(user.id, user.email);
  const base = process.env.APP_URL || "http://localhost:3000";
  const link = `${base.replace(/\/$/, "")}/reset-password?token=${encodeURIComponent(token)}`;

  const res = await sendMail({
    to: user.email,
    subject: "Reset your MYSIQRA HRMS password",
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>MYSIQRA HRMS</h2><p>Click the link below to reset your password (valid for 30 minutes):</p><p><a href="${link}">${link}</a></p><p>If you did not request this, ignore this email.</p></div>`,
    text: `Reset your password: ${link}`,
  });

  if (!res.sent) return { ok: false, message: "SMTP is not configured. Set SMTP_* env vars to send reset emails." };
  return { ok: true, message: "If the account exists, a reset link has been sent." };
}

export async function resetPasswordAction(_: ResetState, formData: FormData): Promise<ResetState> {
  const token = String(formData.get("token") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirmPassword") || "");
  if (!token) return { ok: false, message: "Invalid reset link." };
  if (password.length < 8) return { ok: false, message: "Password must be at least 8 characters." };
  if (password !== confirm) return { ok: false, message: "Passwords do not match." };

  const payload = await verifyPasswordResetToken(token);
  if (!payload) return { ok: false, message: "Reset link is invalid or expired." };

  const user = await db.user.findUnique({ where: { id: payload.userId } });
  if (!user || user.email.toLowerCase() !== payload.email.toLowerCase()) return { ok: false, message: "Reset link is invalid." };

  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } });
  redirect("/login?reset=1");
}
