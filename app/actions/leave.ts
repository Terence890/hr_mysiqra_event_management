"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

const schema = z.object({
  leaveTypeId: z.string().min(1, "Select leave type"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  reason: z.string().trim().min(3, "Reason is required"),
});

export type LeaveActionState = { ok: boolean; message?: string; fieldErrors?: Record<string, string[]> };

export async function createLeaveRequestAction(_: LeaveActionState, formData: FormData): Promise<LeaveActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized." };

  const employee = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] } });
  if (!employee) return { ok: false, message: "No employee profile linked to this account." };

  const parsed = schema.safeParse({
    leaveTypeId: formData.get("leaveTypeId"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };

  const start = new Date(parsed.data.startDate);
  const end = new Date(parsed.data.endDate);
  if (end < start) return { ok: false, message: "End date cannot be before start date." };

  const days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;

  await db.leaveRequest.create({
    data: {
      employeeId: employee.id,
      leaveTypeId: parsed.data.leaveTypeId,
      startDate: start,
      endDate: end,
      totalDays: days,
      reason: parsed.data.reason,
      status: "PENDING",
    },
  });

  revalidatePath("/dashboard/leave");
  return { ok: true, message: "Leave request submitted." };
}
