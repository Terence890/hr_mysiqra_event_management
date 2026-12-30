import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/rbac";

function csv(v: unknown) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !["FOUNDER","ADMIN","HR_MANAGER"].includes(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const now = new Date();
  const month = Number(url.searchParams.get("month") || now.getMonth() + 1);
  const year = Number(url.searchParams.get("year") || now.getFullYear());
  const start = new Date(year, month - 1, 1); start.setHours(0,0,0,0);
  const end = new Date(year, month, 0); end.setHours(23,59,59,999);

  const rows = await db.attendanceSession.findMany({
    where: { attendanceDate: { gte: start, lte: end } },
    orderBy: [{ attendanceDate: "asc" }],
    include: { employee: { select: { employeeCode: true, firstName: true, lastName: true, department: { select: { name: true } } } } },
  });

  const header = ["Date","Employee Code","Employee Name","Department","Status","Check In","Check Out","Work Minutes"];
  const lines = rows.map((r) => [r.attendanceDate.toISOString().slice(0,10), r.employee.employeeCode, `${r.employee.firstName} ${r.employee.lastName}`.trim(), r.employee.department?.name || "", r.status, r.checkInAt?.toISOString() || "", r.checkOutAt?.toISOString() || "", r.workMinutes].map(csv).join(","));
  const body = [header.join(","), ...lines].join("\n");
  return new NextResponse(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="attendance-${year}-${month}.csv"` } });
}

