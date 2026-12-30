"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";
import { sendMail } from "@/lib/mail";
import { writeAuditLog } from "@/lib/audit";

export type ResignationState = { ok: boolean; message?: string };

export async function submitResignationAction(_: ResignationState, formData: FormData): Promise<ResignationState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized." };
  const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  if (!me) return { ok: false, message: "Employee profile not found." };

  const reason = String(formData.get("reason") || "").trim();
  const preferredLastDay = String(formData.get("preferredLastDay") || "");
  const noticePeriodDays = Number(formData.get("noticePeriodDays") || 30);
  if (!reason || !preferredLastDay) return { ok: false, message: "Reason and preferred last day are required." };

  const existing = await db.resignation.findFirst({ where: { employeeId: me.id, status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED"] } } });
  if (existing) return { ok: false, message: "You already have an active resignation request." };

  const row = await db.resignation.create({
    data: { employeeId: me.id, reason, preferredLastDay: new Date(preferredLastDay), noticePeriodDays: Math.max(0, noticePeriodDays), status: "SUBMITTED" },
  });
  await writeAuditLog({ actorUserId: user.id, action: "RESIGNATION_SUBMITTED", entityType: "Resignation", entityId: row.id, summary: `Resignation submitted by ${me.firstName} ${me.lastName}`.trim() });
  revalidatePath("/dashboard/resignation");
  return { ok: true, message: "Resignation submitted." };
}

export async function updateResignationStatusAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role)) return;
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!id || !["UNDER_REVIEW", "APPROVED", "REJECTED", "COMPLETED", "WITHDRAWN"].includes(status)) return;

  const row = await db.resignation.update({
    where: { id },
    data: {
      status: status as any,
      decidedAt: ["APPROVED", "REJECTED", "COMPLETED"].includes(status) ? new Date() : undefined,
      adminDecisionNote: ["APPROVED", "REJECTED", "COMPLETED"].includes(status) ? `${status} by ${user.role}` : undefined,
    },
    include: { employee: { select: { personalEmail: true, firstName: true } } },
  });

  await writeAuditLog({ actorUserId: user.id, action: `RESIGNATION_${status}`, entityType: "Resignation", entityId: id, summary: `Resignation ${status.toLowerCase()} by ${user.role}` });
  if (row.employee.personalEmail) {
    try {
      await sendMail({
        to: row.employee.personalEmail,
        subject: `Resignation ${status.toLowerCase().replace("_", " ")}`,
        html: `<p>Hi ${row.employee.firstName},</p><p>Your resignation request status is now <b>${status}</b>.</p>`,
        text: `Your resignation request status is now ${status}.`,
      });
    } catch {}
  }

  revalidatePath("/dashboard/resignation");
}
