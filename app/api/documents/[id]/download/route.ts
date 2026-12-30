import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, hasPermission, type AppRole } from "@/lib/rbac";
import { getSignedR2DownloadUrl } from "@/lib/r2";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const doc = await db.document.findUnique({ where: { id } });
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const canReadAll = hasPermission(user.role as AppRole, "documents:read");
  if (!canReadAll) {
    const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });
    if (!me || doc.employeeId !== me.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const url = await getSignedR2DownloadUrl(doc.fileKey);
    return NextResponse.redirect(url);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "R2 not configured" }, { status: 500 });
  }
}
