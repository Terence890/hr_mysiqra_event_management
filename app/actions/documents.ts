"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";
import { uploadToR2, makeR2Key, deleteFromR2 } from "@/lib/r2";
import { writeAuditLog } from "@/lib/audit";

export type DocState = { ok: boolean; message?: string };

export async function uploadDocumentAction(_: DocState, formData: FormData): Promise<DocState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized." };

  const canManage = ["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role);
  const employeeIdInput = String(formData.get("employeeId") || "");
  const title = String(formData.get("title") || "").trim();
  const type = String(formData.get("type") || "OTHER") as any;
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Please select a file." };
  if (!title) return { ok: false, message: "Title is required." };
  if (file.size > 10 * 1024 * 1024) return { ok: false, message: "Max file size is 10MB." };

  const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });
  const employeeId = canManage ? (employeeIdInput || me?.id || null) : (me?.id || null);
  if (!employeeId && !canManage) return { ok: false, message: "Employee profile not found." };

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = makeR2Key(["documents", employeeId || "company", `${Date.now()}-${safeName}`]);
    await uploadToR2({ key, body: bytes, contentType: file.type || "application/octet-stream" });
    const doc = await db.document.create({
      data: {
        employeeId: employeeId || null,
        title,
        type,
        fileKey: key,
        fileName: file.name,
        mimeType: file.type || null,
        sizeBytes: file.size,
        uploadedById: user.id,
        isConfidential: formData.get("isConfidential") === "on",
      },
    });
    await writeAuditLog({ actorUserId: user.id, action: "DOCUMENT_UPLOADED", entityType: "Document", entityId: doc.id, summary: `Document uploaded: ${title}` });
    revalidatePath("/dashboard/documents");
    return { ok: true, message: "Document uploaded." };
  } catch (e: any) {
    return { ok: false, message: e?.message || "Upload failed. Check R2 configuration." };
  }
}

export async function deleteDocumentAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role)) return;
  const id = String(formData.get("id") || "");
  if (!id) return;
  const doc = await db.document.findUnique({ where: { id } });
  if (!doc) return;
  await db.document.delete({ where: { id } });
  try { await deleteFromR2(doc.fileKey); } catch {}
  await writeAuditLog({ actorUserId: user.id, action: "DOCUMENT_DELETED", entityType: "Document", entityId: id, summary: `Document deleted: ${doc.title}` });
  revalidatePath("/dashboard/documents");
}
