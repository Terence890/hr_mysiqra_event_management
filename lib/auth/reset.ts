import { SignJWT, jwtVerify } from "jose";

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return new TextEncoder().encode(secret);
}

export async function createPasswordResetToken(userId: string, email: string) {
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  const token = await new SignJWT({ sub: userId, email, purpose: "password_reset" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getAuthSecret());
  return { token, expiresAt };
}

export async function verifyPasswordResetToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (payload.purpose !== "password_reset" || !payload.sub || !payload.email) return null;
    return { userId: String(payload.sub), email: String(payload.email) };
  } catch { return null; }
}
