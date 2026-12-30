"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/rbac";
import { writeAuditLog } from "@/lib/audit";
import { sendMail } from "@/lib/mail";

export async function reviewLeaveRequestAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") || "");
  const decision = String(formData.get("decision") || "");
  if (!id || !["APPROVE", "REJECT"].includes(decision)) return;

  const user = await requirePermission("leave:approve");
  const req = await db.leaveRequest.findUnique({ where: { id }, include: { leaveType: true } });
  if (!req) return;

  let status = req.status;
  if (user.role === "TEAM_MANAGER") {
    if (req.status !== "PENDING") return;
    status = decision === "APPROVE" ? "MANAGER_APPROVED" : "REJECTED";
  } else if (user.role === "HR_MANAGER" || user.role === "ADMIN" || user.role === "FOUNDER") {
    if (!["PENDING", "MANAGER_APPROVED"].includes(req.status)) return;
    status = decision === "APPROVE" ? "APPROVED" : "REJECTED";
  } else {
    return;
  }

  await db.$transaction(async (tx) => {
    await tx.leaveRequest.update({
      where: { id },
      data: {
        status,
        approverId: user.id,
        approvedAt: decision === "APPROVE" && status === "APPROVED" ? new Date() : req.approvedAt,
        rejectedAt: decision === "REJECT" ? new Date() : null,
        managerNote: user.role === "TEAM_MANAGER" ? (decision === "APPROVE" ? "Approved by manager" : "Rejected by manager") : req.managerNote,
        hrNote: ["HR_MANAGER", "ADMIN", "FOUNDER"].includes(user.role) ? (decision === "APPROVE" ? "Final approval by HR/Admin" : "Rejected by HR/Admin") : req.hrNote,
      },
    });

    // Deduct balance on final approval
    if (status === "APPROVED" && decision === "APPROVE") {
      const year = new Date(req.startDate).getFullYear();
      const existing = await tx.leaveBalance.findUnique({
        where: { employeeId_leaveTypeId_year: { employeeId: req.employeeId, leaveTypeId: req.leaveTypeId, year } },
      });
      const days = Number(req.totalDays);
      if (existing) {
        const used = Number(existing.used) + days;
        const closing = Number(existing.opening) + Number(existing.accrued) + Number(existing.adjusted) - used;
        await tx.leaveBalance.update({ where: { id: existing.id }, data: { used, closing } });
      } else {
        const opening = req.leaveType.annualQuota;
        await tx.leaveBalance.create({
          data: { employeeId: req.employeeId, leaveTypeId: req.leaveTypeId, year, opening, accrued: 0, used: days, adjusted: 0, closing: opening - days },
        });
      }
    }
  });

  await writeAuditLog({ actorUserId: user.id, action: `LEAVE_${status}`, entityType: "LeaveRequest", entityId: id, summary: `Leave ${status.toLowerCase()} by ${user.role}` });

  const emp = await db.employee.findUnique({ where: { id: req.employeeId }, select: { personalEmail: true, firstName: true } });
  if (emp?.personalEmail && ["APPROVED", "REJECTED", "MANAGER_APPROVED"].includes(status)) {
    try {
      await sendMail({
        to: emp.personalEmail,
        subject: `Leave request ${status.toLowerCase().replace("_", " ")}`,
        html: `<p>Hi ${emp.firstName},</p><p>Your leave request (${req.leaveType.name}) was <b>${status}</b>.</p>`,
        text: `Your leave request (${req.leaveType.name}) was ${status}.`,
      });
    } catch {}
  }

  revalidatePath("/dashboard/leave");
}
