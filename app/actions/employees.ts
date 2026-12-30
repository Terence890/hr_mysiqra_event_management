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



