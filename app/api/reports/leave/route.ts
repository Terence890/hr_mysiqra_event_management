import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

function csv(v: unknown) { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER","ADMIN","HR_MANAGER"].includes(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const year = Number(url.searchParams.get("year") || new Date().getFullYear());
  const start = new Date(year, 0, 1); const end = new Date(year, 11, 31, 23, 59, 59, 999);

  const rows = await db.leaveRequest.findMany({
    where: { createdAt: { gte: start, lte: end } },
    orderBy: { createdAt: "desc" },
    include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } }, leaveType: { select: { name: true } } },
  });
  const header = ["Employee Code","Employee","Leave Type","Start Date","End Date","Days","Status","Reason","Requested At"];
  const lines = rows.map((r) => [r.employee.employeeCode, `${r.employee.firstName} ${r.employee.lastName}`.trim(), r.leaveType.name, r.startDate.toISOString().slice(0,10), r.endDate.toISOString().slice(0,10), String(r.totalDays), r.status, r.reason, r.createdAt.toISOString()].map(csv).join(","));
  return new NextResponse([header.join(","), ...lines].join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leave-${year}.csv"` } });
}

