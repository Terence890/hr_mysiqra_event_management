import { createHmac, timingSafeEqual } from "crypto";

type QrPayload = { officeLocationId: string; ts: number };

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

function sign(data: string) {
  return createHmac("sha256", secret()).update(data).digest("hex");
}

export function createAttendanceQrToken(officeLocationId: string, ttlSeconds = 120) {
  const payload: QrPayload = { officeLocationId, ts: Date.now() + ttlSeconds * 1000 };
  const raw = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = sign(raw);
  return `${raw}.${sig}`;
}

export function verifyAttendanceQrToken(token: string): { ok: true; officeLocationId: string } | { ok: false; reason: string } {
  const [raw, sig] = token.split(".");
  if (!raw || !sig) return { ok: false, reason: "Invalid QR token format." };
  const expected = sign(raw);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, reason: "Invalid QR token signature." };
  try {
    const payload = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as QrPayload;
    if (!payload.officeLocationId || !payload.ts) return { ok: false, reason: "Invalid QR token payload." };
    if (Date.now() > payload.ts) return { ok: false, reason: "QR code expired. Please scan the latest office QR." };
    return { ok: true, officeLocationId: payload.officeLocationId };
  } catch {
    return { ok: false, reason: "Invalid QR token." };
  }
}
