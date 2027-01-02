"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { requirePermission } from "@/lib/rbac";
import { writeAuditLog } from "@/lib/audit";
import { sendMail } from "@/lib/mail";
import { buildWelcomeEmail, generateTemporaryPassword } from "@/lib/auth/credentials";

const createEmployeeSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required"),
  lastName: z.string().trim().min(2, "Last name is required"),
  personalEmail: z.string().trim().email("Valid personal email is required"),
  workEmail: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  department: z.string().trim().optional().or(z.literal("")),
  designation: z.string().trim().optional().or(z.literal("")),
  role: z.enum(["EMPLOYEE", "TEAM_MANAGER", "HR_MANAGER", "ADMIN"]).default("EMPLOYEE"),
});

export type CreateEmployeeState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
  tempPassword?: string;
  emailSent?: boolean;
};

function fieldErrors(error: z.ZodError): Record<string, string[]> {
  return error.flatten().fieldErrors as Record<string, string[]>;
}

async function nextEmployeeCode() {
  const count = await db.employee.count();
  return `MQ-${String(count + 1).padStart(3, "0")}`;
}

export async function createEmployeeAction(_: CreateEmployeeState, formData: FormData): Promise<CreateEmployeeState> {
  try {
    await requirePermission("employees:write");
  } catch {
    return { ok: false, message: "You do not have permission to add employees." };
  }

  const parsed = createEmployeeSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    personalEmail: formData.get("personalEmail"),
    workEmail: formData.get("workEmail") || "",
    phone: formData.get("phone") || "",
    department: formData.get("department") || "",
    designation: formData.get("designation") || "",
    role: formData.get("role") || "EMPLOYEE",
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  const data = parsed.data;
  const loginEmail = (data.workEmail || data.personalEmail).toLowerCase();
  const personalEmail = data.personalEmail.toLowerCase();

  const existing = await db.user.findUnique({ where: { email: loginEmail } });
  if (existing) return { ok: false, message: "A user with this email already exists." };

  const tempPassword = generateTemporaryPassword(12);
  const passwordHash = await hashPassword(tempPassword);
  const employeeCode = await nextEmployeeCode();
  const displayName = `${data.firstName} ${data.lastName}`.trim();

  const department =
    data.department
      ? await db.department.upsert({ where: { name: data.department }, update: {}, create: { name: data.department } })
      : null;

  let designationId: string | null = null;
  if (data.designation) {
    if (department?.id) {
      const des = await db.designation.upsert({
        where: { name_departmentId: { name: data.designation, departmentId: department.id } },
        update: {},
        create: { name: data.designation, departmentId: department.id },
      });
      designationId = des.id;
    } else {
      const existingDes = await db.designation.findFirst({ where: { name: data.designation, departmentId: null } });
      const des = existingDes ?? await db.designation.create({ data: { name: data.designation } });
      designationId = des.id;
    }
  }

  const created = await db.user.create({
    data: {
      email: loginEmail,
      passwordHash,
      role: data.role,
      status: "ACTIVE",
      employee: {
        create: {
          employeeCode,
          firstName: data.firstName,
          lastName: data.lastName,
          displayName,
          personalEmail,
          workEmail: data.workEmail ? data.workEmail.toLowerCase() : loginEmail,
          phone: data.phone || null,
          departmentId: department?.id ?? null,
          designationId,
          dateOfJoining: new Date(),
          status: "ACTIVE",
        },
      },
    },
    include: { employee: true },
  });

  if (created.employee) {
    await db.user.update({ where: { id: created.id }, data: { employeeId: created.employee.id } });
  }

  const loginUrl = `${process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/login`;
  const email = buildWelcomeEmail({ name: displayName, email: loginEmail, tempPassword, loginUrl });
  let emailSent = false;
  try {
    const result = await sendMail({ to: personalEmail, subject: email.subject, html: email.html, text: email.text });
    emailSent = result.sent;
  } catch {
    emailSent = false;
  }

  await writeAuditLog({ action: "EMPLOYEE_CREATED", entityType: "Employee", summary: `Employee created: ${personalEmail}` });
  revalidatePath("/dashboard/employees");
  return {
    ok: true,
    emailSent,
    tempPassword: emailSent ? undefined : tempPassword,
    message: emailSent
      ? `Employee created. Login credentials were emailed to ${personalEmail}.`
      : `Employee created. SMTP is not configured, so share these credentials manually.`,
  };
}




export type ActionResult = { ok: boolean; message?: string };

const updateEmployeeSchema = z.object({
  id: z.string().min(1),
  firstName: z.string().trim().min(2, "First name is required"),
  lastName: z.string().trim().min(2, "Last name is required"),
  personalEmail: z.string().trim().email("Valid personal email is required"),
  workEmail: z.string().trim().email("Valid work email is required"),
  phone: z.string().trim().optional().or(z.literal("")),
  department: z.string().trim().optional().or(z.literal("")),
  designation: z.string().trim().optional().or(z.literal("")),
  role: z.enum(["EMPLOYEE", "TEAM_MANAGER", "HR_MANAGER", "ADMIN", "FOUNDER"]),
  status: z.enum(["ACTIVE", "ON_PROBATION", "ON_LEAVE", "NOTICE_PERIOD", "RESIGNED", "TERMINATED", "INACTIVE"]),
});

export async function updateEmployeeAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  try { await requirePermission("employees:write"); } catch { return { ok: false, message: "You do not have permission to edit employees." }; }
  const parsed = updateEmployeeSchema.safeParse({
    id: formData.get("id"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    personalEmail: formData.get("personalEmail"),
    workEmail: formData.get("workEmail"),
    phone: formData.get("phone") || "",
    department: formData.get("department") || "",
    designation: formData.get("designation") || "",
    role: formData.get("role") || "EMPLOYEE",
    status: formData.get("status") || "ACTIVE",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid input." };
  const data = parsed.data;
  const employee = await db.employee.findUnique({ where: { id: data.id }, include: { user: true } });
  if (!employee) return { ok: false, message: "Employee not found." };

  const loginEmail = data.workEmail.toLowerCase();
  const emailOwner = await db.user.findUnique({ where: { email: loginEmail } });
  if (emailOwner && emailOwner.id !== employee.userId) return { ok: false, message: "This work email is already used by another account." };

  const department = data.department
    ? await db.department.upsert({ where: { name: data.department }, update: {}, create: { name: data.department } })
    : null;
  let designationId: string | null = null;
  if (data.designation) {
    if (department?.id) {
      const des = await db.designation.upsert({
        where: { name_departmentId: { name: data.designation, departmentId: department.id } },
        update: {},
        create: { name: data.designation, departmentId: department.id },
      });
      designationId = des.id;
    } else {
      const existingDes = await db.designation.findFirst({ where: { name: data.designation, departmentId: null } });
      const des = existingDes ?? await db.designation.create({ data: { name: data.designation } });
      designationId = des.id;
    }
  }

  await db.employee.update({
    where: { id: employee.id },
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      displayName: `${data.firstName} ${data.lastName}`.trim(),
      personalEmail: data.personalEmail.toLowerCase(),
      workEmail: loginEmail,
      phone: data.phone || null,
      departmentId: department?.id ?? null,
      designationId,
      status: data.status,
    },
  });

  if (employee.userId) {
    await db.user.update({
      where: { id: employee.userId },
      data: {
        email: loginEmail,
        role: data.role,
        status: data.status === "ACTIVE" || data.status === "ON_PROBATION" || data.status === "ON_LEAVE" || data.status === "NOTICE_PERIOD" ? "ACTIVE" : "INACTIVE",
      },
    });
  }

  await writeAuditLog({ action: "EMPLOYEE_UPDATED", entityType: "Employee", entityId: employee.id, summary: "Employee updated: " + loginEmail });
  revalidatePath("/dashboard/employees");
  return { ok: true, message: "Employee details updated." };
}

export async function deleteEmployeeAction(formData: FormData): Promise<ActionResult> {
  const session = await requirePermission("employees:write").catch(() => null);
  if (!session || !["FOUNDER", "ADMIN"].includes(session.role)) {
    return { ok: false, message: "Only Admin/Founder can delete employees." };
  }
  const id = String(formData.get("id") || "");
  if (!id) return { ok: false, message: "Employee id is required." };

  const employee = await db.employee.findUnique({ where: { id }, include: { user: true } });
  if (!employee) return { ok: false, message: "Employee not found." };
  if (employee.userId === session.id) return { ok: false, message: "You cannot delete your own account." };

  try {
    await db.$transaction(async (tx) => {
      if (employee.userId) {
        await tx.session.deleteMany({ where: { userId: employee.userId } });
        await tx.notification.deleteMany({ where: { userId: employee.userId } });
        await tx.auditLog.updateMany({ where: { actorUserId: employee.userId }, data: { actorUserId: null } });
        await tx.user.update({ where: { id: employee.userId }, data: { employeeId: null } }).catch(() => {});
      }
      await tx.employee.delete({ where: { id: employee.id } });
      if (employee.userId) {
        await tx.user.delete({ where: { id: employee.userId } }).catch(() => {});
      }
    });
    await writeAuditLog({ action: "EMPLOYEE_DELETED", entityType: "Employee", entityId: id, summary: "Employee deleted: " + (employee.workEmail || employee.employeeCode) });
    revalidatePath("/dashboard/employees");
    return { ok: true, message: "Employee deleted." };
  } catch (e: any) {
    // Fallback: deactivate if hard delete is blocked by related records
    if (employee.userId) {
      await db.user.update({ where: { id: employee.userId }, data: { status: "INACTIVE" } }).catch(() => {});
    }
    await db.employee.update({ where: { id: employee.id }, data: { status: "INACTIVE" } }).catch(() => {});
    revalidatePath("/dashboard/employees");
    return { ok: false, message: "Could not fully delete because this employee has linked records (attendance/payroll/docs). The account was deactivated instead." };
  }
}
