import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getDiceBearAvatarUrl } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";
import { DocumentUploadForm } from "@/components/dashboard/document-upload-form";
import { DocumentsTable } from "@/components/dashboard/documents-table";

export const dynamic = "force-dynamic";
function initials(name: string) { return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }
function fmt(d: Date) { return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }

export default async function DocumentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = user.role as AppRole;

  const name = user.employee?.displayName || [user.employee?.firstName, user.employee?.lastName].filter(Boolean).join(" ") || user.email.split("@")[0];
  const dashboardUser: DashboardUser = { name, email: user.email, role: user.role, roleLabel: ROLE_LABELS[role] ?? user.role, initials: initials(name), avatarUrl: user.employee?.avatarUrl || getDiceBearAvatarUrl({ seed: user.employee?.employeeCode || user.email, style: "initials", backgroundColor: "D4A54A" }) };

  const me = await db.employee.findFirst({ where: { OR: [{ userId: user.id }, { workEmail: user.email }] }, select: { id: true } });
  const canReadAll = hasPermission(role, "documents:read");
  const canManage = ["FOUNDER", "ADMIN", "HR_MANAGER"].includes(user.role);

  const [employees, docs] = await Promise.all([
    canManage ? db.employee.findMany({ where: { status: "ACTIVE" }, orderBy: { firstName: "asc" }, select: { id: true, employeeCode: true, firstName: true, lastName: true } }) : Promise.resolve([]),
    db.document.findMany({
      where: canReadAll ? {} : { employeeId: me?.id || "__none__" },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } } },
    }),
  ]);

  return (
    <DashboardShell user={dashboardUser}>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark dark:text-gold-light">DOCUMENTS</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Documents</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Upload and manage employee documents (Cloudflare R2 storage).</p>
        </div>

        <DocumentUploadForm canManage={canManage} employees={employees.map((e) => ({ id: e.id, label: `${e.employeeCode} · ${e.firstName} ${e.lastName}` }))} />

        <DocumentsTable
          canDelete={canManage}
          rows={docs.map((d) => ({
            id: d.id,
            title: d.title,
            type: d.type,
            fileName: d.fileName,
            employee: d.employee ? `${d.employee.employeeCode} · ${d.employee.firstName} ${d.employee.lastName}` : "Company / Unassigned",
            createdAt: fmt(d.createdAt),
            confidential: d.isConfidential,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
