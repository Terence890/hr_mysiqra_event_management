"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

export type PayrollRuleState = { ok: boolean; message?: string };
export async function savePayrollRulesAction(_: PayrollRuleState, formData: FormData): Promise<PayrollRuleState> {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER","ADMIN","HR_MANAGER"].includes(user.role)) return { ok: false, message: "No permission." };
  const value = {
    pfPercent: Math.max(0, Number(formData.get("pfPercent") || 0)),
    esiPercent: Math.max(0, Number(formData.get("esiPercent") || 0)),
    professionalTaxMonthly: Math.max(0, Number(formData.get("professionalTaxMonthly") || 0)),
  };
  await db.companySetting.upsert({ where: { key: "payroll_rules" }, update: { value, updatedBy: user.id }, create: { key: "payroll_rules", value, updatedBy: user.id } });
  revalidatePath("/dashboard/settings/payroll");
  revalidatePath("/dashboard/payroll");
  return { ok: true, message: "Payroll rules saved." };
}
