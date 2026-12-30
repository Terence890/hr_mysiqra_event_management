import { db } from "@/lib/db";

export async function writeAuditLog(input: { actorUserId?: string | null; action: string; entityType: string; entityId?: string | null; summary?: string | null; before?: unknown; after?: unknown }) {
  try {
    await db.auditLog.create({ data: { actorUserId: input.actorUserId ?? null, action: input.action, entityType: input.entityType, entityId: input.entityId ?? null, summary: input.summary ?? null, before: input.before as any, after: input.after as any } });
  } catch {
    // never block main flow
  }
}
