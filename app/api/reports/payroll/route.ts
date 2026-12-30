import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

function csv(v: unknown) { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER","ADMIN","HR_MANAGER"].includes(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const now = new Date();
  const month = Number(url.searchParams.get("month") || now.getMonth() + 1);
  const year = Number(url.searchParams.get("year") || now.getFullYear());

  const run = await db.payrollRun.findUnique({ where: { periodMonth_periodYear: { periodMonth: month, periodYear: year } }, include: { items: { include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } } }, orderBy: { generatedAt: "asc" } } } });
  const header = ["Employee Code","Employee","Present Days","Payable Hours","Hourly Rate","Attendance Earning","Incentive","Gross","Deductions","Net","Status"];
  const lines = (run?.items || []).map((i) => [i.employee.employeeCode, `${i.employee.firstName} ${i.employee.lastName}`.trim(), i.presentDays, i.payableHours, i.hourlyRate, i.attendanceEarning, i.incentiveAmount, i.grossEarning, i.totalDeductions, i.netPay, i.status].map(csv).join(","));
  const name = `payroll-${year}-${month}.csv`;
  return new NextResponse([header.join(","), ...lines].join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"` } });
}

