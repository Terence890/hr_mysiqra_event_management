import type {
  Add01Icon,
} from "@hugeicons/core-free-icons";

export type IconType = typeof Add01Icon;

export type NavItem = { label: string; icon: IconType; href: string; active?: boolean; badge?: string; roles?: string[] };
export type Stat = { label: string; value: string; note: string; icon: IconType; tone: "gold" | "success" | "warn" | "muted" };
export type AttendanceRow = { id: string; name: string; dept: string; checkIn: string; checkOut: string; hours: string; status: string };
export type PendingAction = { title: string; meta: string; tag: string; tagTone: "gold" | "danger" | "warn" | "muted" };

export type DashboardUser = {
  name: string;
  email: string;
  role: string;
  roleLabel: string;
  initials: string;
  avatarUrl?: string | null;
};
