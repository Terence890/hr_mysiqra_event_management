"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/rbac";
import { writeAuditLog } from "@/lib/audit";

const salarySchema = z.object({
  employeeId: z.string().min(1),
  ctcMonthly: z.coerce.number().min(0),
  basicMonthly: z.coerce.number().min(0),
  hourlyRate: z.coerce.number().min(0),
  workingDaysPerMonth: z.coerce.number().int().min(1).max(31),
  workingHoursPerDay: z.coerce.number().min(1).max(24),
});

export type SimpleState = { ok: boolean; message?: string };

export async function saveSalaryStructureAction(_: SimpleState, formData: FormData): Promise<SimpleState> {
  try { await requirePermission("employees:salary"); } catch { return { ok: false, message: "No permission." }; }
  const parsed = salarySchema.safeParse({
    employeeId: formData.get("employeeId"), ctcMonthly: formData.get("ctcMonthly"), basicMonthly: formData.get("basicMonthly"),
    hourlyRate: formData.get("hourlyRate"), workingDaysPerMonth: formData.get("workingDaysPerMonth"), workingHoursPerDay: formData.get("workingHoursPerDay"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid input." };
  const d = parsed.data;
  await db.$transaction([
    db.salaryStructure.updateMany({ where: { employeeId: d.employeeId, isActive: true }, data: { isActive: false, effectiveTo: new Date() } }),
    db.salaryStructure.create({ data: { employeeId: d.employeeId, effectiveFrom: new Date(), ctcMonthly: d.ctcMonthly, basicMonthly: d.basicMonthly, hourlyRate: d.hourlyRate, workingDaysPerMonth: d.workingDaysPerMonth, workingHoursPerDay: d.workingHoursPerDay, isActive: true } }),
  ]);
  revalidatePath("/dashboard/payroll");
  return { ok: true, message: "Salary structure saved." };
}

export async function createIncentiveAction(_: SimpleState, formData: FormData): Promise<SimpleState> {
  let user;
  try { user = await requirePermission("incentives:write"); } catch { return { ok: false, message: "No permission." }; }
  const employeeId = String(formData.get("employeeId") || "");
  const title = String(formData.get("title") || "").trim();
  const amount = Number(formData.get("amount") || 0);
  if (!employeeId || !title || amount <= 0) return { ok: false, message: "Employee, title and valid amount are required." };
  await db.incentive.create({ data: { employeeId, createdById: user.id, title, amount, reason: String(formData.get("reason") || "") || null, incentiveDate: new Date(), status: "PENDING" } });
  revalidatePath("/dashboard/payroll");
  return { ok: true, message: "Incentive added (pending approval)." };
}

export async function approveIncentiveAction(formData: FormData): Promise<void> {
  let user;
  try { user = await requirePermission("incentives:approve"); } catch { return; }
  const id = String(formData.get("id") || "");
  const decision = String(formData.get("decision") || "");
  if (!id || !["APPROVED","REJECTED"].includes(decision)) return;
  await db.incentive.update({ where: { id }, data: { status: decision as "APPROVED" | "REJECTED", approvedById: user.id, approvedAt: new Date() } });
  revalidatePath("/dashboard/payroll");
}

export async function generatePayrollRunAction(_: SimpleState, formData: FormData): Promise<SimpleState> {
  try { await requirePermission("payroll:write"); } catch { return { ok: false, message: "No permission." }; }
  const month = Number(formData.get("month"));
  const year = Number(formData.get("year"));
  if (!month || !year) return { ok: false, message: "Month and year are required." };

  const start = new Date(year, month - 1, 1); start.setHours(0,0,0,0);
  const end = new Date(year, month, 0); end.setHours(23,59,59,999);
  const label = start.toLocaleString("en-IN", { month: "long", year: "numeric" });

  const employees = await db.employee.findMany({ where: { status: "ACTIVE" }, include: { salaryStructures: { where: { isActive: true }, orderBy: { effectiveFrom: "desc" }, take: 1 } } });
  if (employees.length === 0) return { ok: false, message: "No active employees found." };

  const run = await db.payrollRun.upsert({
    where: { periodMonth_periodYear: { periodMonth: month, periodYear: year } },
    update: { label, status: "DRAFT" },
    create: { periodMonth: month, periodYear: year, label, status: "DRAFT" },
  });

  const rulesSetting = await db.companySetting.findUnique({ where: { key: "payroll_rules" } });
  const rules = (rulesSetting?.value as any) || {};
  const pfPercent = Number(rules.pfPercent ?? 0);
  const esiPercent = Number(rules.esiPercent ?? 0);
  const professionalTaxMonthly = Number(rules.professionalTaxMonthly ?? 0);

  let totalGross = 0, totalNet = 0, totalIncentives = 0, totalDeductions = 0;
  for (const emp of employees) {
    const structure = emp.salaryStructures[0];
    const hourlyRate = structure ? Number(structure.hourlyRate) : 0;
    const sessions = await db.attendanceSession.findMany({ where: { employeeId: emp.id, attendanceDate: { gte: start, lte: end } } });
    const payableMinutes = sessions.reduce((a, s) => a + (s.payableMinutes || s.workMinutes || 0), 0);
    const presentDays = sessions.filter((s) => ["PRESENT","LATE","HALF_DAY","PENDING_REVIEW"].includes(s.status)).length;
    const payableHours = +(payableMinutes / 60).toFixed(2);
    const attendanceEarning = +(payableHours * hourlyRate).toFixed(2);
    const incentives = await db.incentive.aggregate({ where: { employeeId: emp.id, status: "APPROVED", incentiveDate: { gte: start, lte: end } }, _sum: { amount: true } });
    const incentiveAmount = Number(incentives._sum.amount || 0);
    const gross = +(attendanceEarning + incentiveAmount).toFixed(2);
    const pfDeduction = +(gross * pfPercent / 100).toFixed(2);
    const esiDeduction = +(gross * esiPercent / 100).toFixed(2);
    const deductions = +(pfDeduction + esiDeduction + professionalTaxMonthly).toFixed(2);
    const net = +(gross - deductions).toFixed(2);
    totalGross += gross; totalNet += net; totalIncentives += incentiveAmount; totalDeductions += deductions;

    await db.payrollItem.upsert({
      where: { payrollRunId_employeeId: { payrollRunId: run.id, employeeId: emp.id } },
      update: { presentDays, payableHours, hourlyRate, attendanceEarning, incentiveAmount, grossEarning: gross, pfDeduction, esiDeduction, professionalTax: professionalTaxMonthly, totalDeductions: deductions, netPay: net, status: "DRAFT" },
      create: { payrollRunId: run.id, employeeId: emp.id, scheduledWorkDays: structure?.workingDaysPerMonth ?? 26, presentDays, payableHours, hourlyRate, attendanceEarning, incentiveAmount, grossEarning: gross, pfDeduction, esiDeduction, professionalTax: professionalTaxMonthly, totalDeductions: deductions, netPay: net, status: "DRAFT" },
    });
  }

  await db.payrollRun.update({ where: { id: run.id }, data: { totalGross, totalNet, totalIncentives, totalDeductions } });
  await writeAuditLog({ action: "PAYROLL_GENERATED", entityType: "PayrollRun", entityId: run.id, summary: `Payroll generated for ${label}` });
  revalidatePath("/dashboard/payroll");
  return { ok: true, message: `Payroll generated for ${label}.` };
}

export async function updatePayrollRunStatusAction(formData: FormData): Promise<void> {
  let user;
  try { user = await requirePermission("payroll:approve"); } catch { return; }
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!id || !["APPROVED", "LOCKED", "PAID"].includes(status)) return;
  const now = new Date();
  await db.payrollRun.update({
    where: { id },
    data: {
      status: status as "APPROVED" | "LOCKED" | "PAID",
      approvedById: status === "APPROVED" ? user.id : undefined,
      approvedAt: status === "APPROVED" ? now : undefined,
      lockedAt: status === "LOCKED" ? now : undefined,
      paidAt: status === "PAID" ? now : undefined,
    },
  });
  if (status !== "DRAFT") {
    await db.payrollItem.updateMany({ where: { payrollRunId: id }, data: { status: status as "APPROVED" | "LOCKED" | "PAID" } });
  }
  await writeAuditLog({ actorUserId: user.id, action: `PAYROLL_${status}`, entityType: "PayrollRun", entityId: id, summary: `Payroll run ${status.toLowerCase()} by ${user.role}` });
  revalidatePath("/dashboard/payroll");
}
