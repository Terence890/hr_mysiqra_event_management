import type { SessionPayload } from "@/lib/auth/session";
import { getSessionTokenFromCookies, verifySessionToken } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type AppRole = SessionPayload["role"];

export const ROLE_LABELS: Record<AppRole, string> = {
  FOUNDER: "Founder / Super Admin",
  ADMIN: "Admin",
  HR_MANAGER: "HR Manager",
  TEAM_MANAGER: "Team Manager",
  EMPLOYEE: "Employee",
};

export type Permission =
  | "dashboard:view"
  | "employees:read"
  | "employees:write"
  | "employees:salary"
  | "attendance:read"
  | "attendance:write"
  | "attendance:approve"
  | "leave:read"
  | "leave:request"
  | "leave:approve"
  | "payroll:read"
  | "payroll:write"
  | "payroll:approve"
  | "incentives:read"
  | "incentives:write"
  | "incentives:approve"
  | "resignation:read"
  | "resignation:write"
  | "resignation:approve"
  | "documents:read"
  | "documents:write"
  | "assets:read"
  | "assets:write"
  | "settings:read"
  | "settings:write"
  | "audit:read";

export const ROLE_PERMISSIONS: Record<AppRole, Permission[]> = {
  FOUNDER: [
    "dashboard:view",
    "employees:read","employees:write","employees:salary",
    "attendance:read","attendance:write","attendance:approve",
    "leave:read","leave:request","leave:approve",
    "payroll:read","payroll:write","payroll:approve",
    "incentives:read","incentives:write","incentives:approve",
    "resignation:read","resignation:write","resignation:approve",
    "documents:read","documents:write",
    "assets:read","assets:write",
    "settings:read","settings:write",
    "audit:read",
  ],
  ADMIN: [
    "dashboard:view",
    "employees:read","employees:write","employees:salary",
    "attendance:read","attendance:write","attendance:approve",
    "leave:read","leave:request","leave:approve",
    "payroll:read","payroll:write","payroll:approve",
    "incentives:read","incentives:write","incentives:approve",
    "resignation:read","resignation:write","resignation:approve",
    "documents:read","documents:write",
    "assets:read","assets:write",
    "settings:read","settings:write",
    "audit:read",
  ],
  HR_MANAGER: [
    "dashboard:view",
    "employees:read","employees:write",
    "attendance:read","attendance:write","attendance:approve",
    "leave:read","leave:approve",
    "payroll:read","payroll:write",
    "incentives:read","incentives:write",
    "resignation:read","resignation:write",
    "documents:read","documents:write",
    "assets:read","assets:write",
    "settings:read",
  ],
  TEAM_MANAGER: [
    "dashboard:view",
    "employees:read",
    "attendance:read",
    "leave:read","leave:approve",
    "incentives:read","incentives:write",
    "resignation:read",
    "documents:read",
  ],
  EMPLOYEE: [
    "dashboard:view",
    "employees:read",
    "attendance:read","attendance:write",
    "leave:read","leave:request",
    "payroll:read",
    "incentives:read",
    "resignation:read","resignation:write",
    "documents:read",
  ],
};

export function hasPermission(role: AppRole, permission: Permission) {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyRole(role: AppRole, roles: AppRole[]) {
  return roles.includes(role);
}

export async function getCurrentSession() {
  const token = await getSessionTokenFromCookies();
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getCurrentSession();
  if (!session?.sub) return null;

  try {
    const user = await db.user.findUnique({
      where: { id: session.sub },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        employeeId: true,
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            displayName: true,
            workEmail: true,
            departmentId: true,
            managerId: true,
            status: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!user || user.status !== "ACTIVE") return null;
    return user;
  } catch {
    // DB unavailable/misconfigured; treat as unauthenticated.
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!hasPermission(user.role as AppRole, permission)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}


