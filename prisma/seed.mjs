import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "founder@mysiqra.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@123";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const founder = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "FOUNDER", status: "ACTIVE", passwordHash },
    create: {
      email: adminEmail,
      passwordHash,
      role: "FOUNDER",
      status: "ACTIVE",
    },
  });

  const hrDept = await prisma.department.upsert({
    where: { name: "Human Resources" },
    update: {},
    create: { name: "Human Resources", code: "HR", description: "People operations and HR administration" },
  });

  const opsDept = await prisma.department.upsert({
    where: { name: "Operations" },
    update: {},
    create: { name: "Operations", code: "OPS", description: "Event operations and coordination" },
  });

  await prisma.designation.upsert({
    where: { name_departmentId: { name: "Founder", departmentId: opsDept.id } },
    update: {},
    create: { name: "Founder", departmentId: opsDept.id, level: 10 },
  }).catch(async () => {
    // fallback if unique shape differs in DB state; ignore
  });

  await prisma.officeLocation.create({
    data: {
      name: "MYSIQRA Head Office",
      address: "Mysiqra Event Productions Office",
      latitude: 0,
      longitude: 0,
      radiusMeters: 100,
      isActive: true,
    },
  }).catch(() => {});

  const leaveTypes = [
    { name: "Casual Leave", code: "CL", isPaid: true, annualQuota: 12 },
    { name: "Sick Leave", code: "SL", isPaid: true, annualQuota: 10 },
    { name: "Earned Leave", code: "EL", isPaid: true, annualQuota: 15 },
    { name: "Unpaid Leave", code: "LWP", isPaid: false, annualQuota: 0 },
  ];

  for (const lt of leaveTypes) {
    await prisma.leaveType.upsert({
      where: { name: lt.name },
      update: {},
      create: lt,
    });
  }

  // Seed employee account
  const empEmail = (process.env.SEED_EMPLOYEE_EMAIL || "employee@mysiqra.com").toLowerCase();
  const empPassword = process.env.SEED_EMPLOYEE_PASSWORD || "Employee@123";
  const empHash = await bcrypt.hash(empPassword, 12);
  const employeeUser = await prisma.user.upsert({
    where: { email: empEmail },
    update: { role: "EMPLOYEE", status: "ACTIVE", passwordHash: empHash },
    create: { email: empEmail, passwordHash: empHash, role: "EMPLOYEE", status: "ACTIVE" },
  });
  const existingEmp = await prisma.employee.findFirst({ where: { userId: employeeUser.id } });
  if (!existingEmp) {
    const emp = await prisma.employee.create({
      data: {
        userId: employeeUser.id,
        employeeCode: "MQ-001",
        firstName: "Test",
        lastName: "Employee",
        displayName: "Test Employee",
        personalEmail: empEmail,
        workEmail: empEmail,
        departmentId: opsDept.id,
        dateOfJoining: new Date(),
        status: "ACTIVE",
      },
    });
    await prisma.user.update({ where: { id: employeeUser.id }, data: { employeeId: emp.id } });
  }

  console.log("Seed complete.");
  console.log("Founder login:", adminEmail);
  console.log("Founder password:", adminPassword);
  console.log("Employee login:", empEmail);
  console.log("Employee password:", empPassword);
  console.log("IMPORTANT: Change passwords after first login.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
