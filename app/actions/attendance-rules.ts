"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

function canManage(role: string) { return ["FOUNDER","ADMIN","HR_MANAGER"].includes(role); }
export type RuleState = { ok: boolean; message?: string };

export async function saveAttendanceRulesAction(_: RuleState, formData: FormData): Promise<RuleState> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return { ok: false, message: "No permission." };
  const workStartHour = Math.min(23, Math.max(0, Number(formData.get("workStartHour") || 10)));
  const workStartMinute = Math.min(59, Math.max(0, Number(formData.get("workStartMinute") || 0)));
  const lateAfterMinutes = Math.max(0, Number(formData.get("lateAfterMinutes") || 15));
  const halfDayMinutes = Math.max(60, Number(formData.get("halfDayMinutes") || 240));
  const weekendDays = String(formData.get("weekendDays") || "0").split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n) && n >= 0 && n <= 6);
  const value = { workStartHour, workStartMinute, lateAfterMinutes, halfDayMinutes, weekendDays };
  await db.companySetting.upsert({ where: { key: "attendance_rules" }, update: { value, updatedBy: user.id }, create: { key: "attendance_rules", value, updatedBy: user.id } });
  revalidatePath("/dashboard/settings/rules");
  return { ok: true, message: "Attendance rules saved." };
}

export async function addHolidayAction(_: RuleState, formData: FormData): Promise<RuleState> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return { ok: false, message: "No permission." };
  const name = String(formData.get("name") || "").trim();
  const date = String(formData.get("date") || "");
  if (!name || !date) return { ok: false, message: "Name and date are required." };
  await db.holiday.create({ data: { name, date: new Date(date), isOptional: formData.get("isOptional") === "on" } });
  revalidatePath("/dashboard/settings/rules");
  return { ok: true, message: "Holiday added." };
}

export async function deleteHolidayAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return;
  const id = String(formData.get("id") || "");
  if (!id) return;
  await db.holiday.delete({ where: { id } }).catch(() => {});
  revalidatePath("/dashboard/settings/rules");
}

