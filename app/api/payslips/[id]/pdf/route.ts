import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { db } from "@/lib/db";
import { getCurrentUser, hasPermission, type AppRole } from "@/lib/rbac";
import { uploadToR2, makeR2Key, getSignedR2DownloadUrl } from "@/lib/r2";

function money(v: unknown) { return `Rs ${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const item = await db.payrollItem.findUnique({
    where: { id },
    include: {
      payrollRun: true,
      payslip: true,
      employee: { include: { department: { select: { name: true } }, designation: { select: { name: true } } } },
    },
  });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const canReadAll = hasPermission(user.role as AppRole, "payroll:read");
  if (!canReadAll) {
    const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });
    if (!me || item.employeeId !== me.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // If already stored in R2, redirect to signed URL
  if (item.payslip?.fileKey) {
    try {
      const url = await getSignedR2DownloadUrl(item.payslip.fileKey);
      return NextResponse.redirect(url);
    } catch {
      // fall through to regenerate
    }
  }

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  const draw = (text: string, x: number, y: number, size = 10, f = font, color = rgb(0.1,0.1,0.1)) => page.drawText(String(text), { x, y, size, font: f, color });

  page.drawRectangle({ x: 0, y: height - 90, width, height: 90, color: rgb(0.96, 0.93, 0.86) });
  draw("MYSIQRA HRMS", 40, height - 45, 20, bold, rgb(0.55, 0.4, 0.12));
  draw(`Payslip - ${item.payrollRun.label}`, 40, height - 65, 12, font, rgb(0.25,0.25,0.25));
  draw(`Status: ${item.payrollRun.status}`, 430, height - 50, 10, bold, rgb(0.35,0.35,0.35));

  const empName = `${item.employee.firstName} ${item.employee.lastName}`.trim();
  let y = height - 130;
  draw("Employee Details", 40, y, 12, bold); y -= 18;
  for (const [k,v] of [["Name", empName], ["Employee Code", item.employee.employeeCode], ["Department", item.employee.department?.name || "-"], ["Designation", item.employee.designation?.name || "-"]]) { draw(`${k}:`, 40, y, 10, bold); draw(String(v), 150, y, 10); y -= 16; }
  y -= 10; draw("Earnings", 40, y, 12, bold, rgb(0.15,0.45,0.2)); y -= 18;
  for (const [k,v] of [["Present Days", String(Number(item.presentDays))], ["Payable Hours", String(Number(item.payableHours))], ["Hourly Rate", money(item.hourlyRate)], ["Attendance Earning", money(item.attendanceEarning)], ["Incentive Amount", money(item.incentiveAmount)], ["Gross Earning", money(item.grossEarning)]]) { draw(k, 40, y, 10); draw(v, 260, y, 10, bold); y -= 16; }
  y -= 10; draw("Deductions / Net", 40, y, 12, bold, rgb(0.55,0.2,0.15)); y -= 18;
  for (const [k,v] of [["Total Deductions", money(item.totalDeductions)], ["Net Pay", money(item.netPay)]]) { draw(k, 40, y, 10); draw(v, 260, y, 10, bold); y -= 16; }
  y -= 20; page.drawLine({ start: { x: 40, y }, end: { x: width - 40, y }, thickness: 1, color: rgb(0.85,0.8,0.7) }); y -= 20;
  draw(`Generated on ${new Date().toLocaleString("en-IN")}`, 40, y, 9, font, rgb(0.4,0.4,0.4));
  draw("This is a system-generated payslip from MYSIQRA HRMS.", 40, y - 14, 9, font, rgb(0.4,0.4,0.4));

  const bytes = Buffer.from(await pdf.save());
  const fileName = `payslip-${item.employee.employeeCode}-${item.payrollRun.periodMonth}-${item.payrollRun.periodYear}.pdf`;
  const key = makeR2Key(["payslips", String(item.payrollRun.periodYear), String(item.payrollRun.periodMonth), fileName]);

  // Store in R2 when configured; otherwise just return the PDF
  try {
    await uploadToR2({ key, body: bytes, contentType: "application/pdf" });
    await db.payslip.upsert({
      where: { payrollItemId: item.id },
      update: { fileKey: key, fileUrl: null, periodLabel: item.payrollRun.label, employeeCode: item.employee.employeeCode },
      create: { payrollItemId: item.id, employeeCode: item.employee.employeeCode, periodLabel: item.payrollRun.label, fileKey: key },
    });
  } catch {
    // R2 not configured - still return generated PDF
  }

  return new NextResponse(bytes, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${fileName}"` } });
}
