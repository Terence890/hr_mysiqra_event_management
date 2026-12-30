"use server";

import { redirect } from "next/navigation";
import { createHash } from "crypto";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  getSessionTokenFromCookies,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validators/auth";

export type AuthState = { ok: boolean; message?: string; fieldErrors?: Record<string, string[]> };

function toFieldErrors(error: import("zod").ZodError): Record<string, string[]> {
  return error.flatten().fieldErrors as Record<string, string[]>;
}

function roleHome(role: string) {
  switch (role) {
    case "FOUNDER":
    case "ADMIN":
    case "HR_MANAGER":
    case "TEAM_MANAGER":
    case "EMPLOYEE":
      return "/dashboard";
    default:
      return "/dashboard";
  }
}

export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const email = parsed.data.email.toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.status !== "ACTIVE") {
    return { ok: false, message: "Invalid email or password." };
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) return { ok: false, message: "Invalid email or password." };

  const { token, expiresAt } = await createSessionToken({
    sub: user.id,
    role: user.role,
    email: user.email,
    employeeId: user.employeeId,
  });

  await db.session.create({
    data: {
      userId: user.id,
      tokenHash: createHash("sha256").update(token).digest("hex"),
      expiresAt,
    },
  });
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await setSessionCookie(token, expiresAt);

  redirect(roleHome(user.role));
}

export async function logoutAction() {
  const token = await getSessionTokenFromCookies();
  if (token) {
    await db.session
      .updateMany({
        where: { tokenHash: createHash("sha256").update(token).digest("hex"), revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch(() => {});
  }
  await clearSessionCookie();
  redirect("/login");
}
