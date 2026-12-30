import {
  Analytics01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  CalendarCheckOut01Icon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  DashboardSquare01Icon,
  File01Icon,
  Money01Icon,
  QrCodeIcon,
  Settings01Icon,
  UserGroupIcon,
  UserIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import type { AttendanceRow, NavItem, PendingAction, Stat } from "./types";

export const navItems: NavItem[] = [
  { label: "Dashboard", icon: DashboardSquare01Icon, href: "/dashboard" },
  { label: "Employees", icon: UserGroupIcon, href: "/dashboard/employees", roles: ["FOUNDER","ADMIN","HR_MANAGER"] },
  { label: "Attendance", icon: QrCodeIcon, href: "/dashboard/attendance" },
  { label: "Leave", icon: Calendar03Icon, href: "/dashboard/leave" },
  { label: "Payroll", icon: Wallet01Icon, href: "/dashboard/payroll" },
  { label: "Resignation", icon: CalendarCheckOut01Icon, href: "/dashboard/resignation" },
  { label: "Assets", icon: Briefcase01Icon, href: "/dashboard/assets" },
  { label: "Documents", icon: File01Icon, href: "/dashboard/documents" },
  { label: "Reports", icon: Analytics01Icon, href: "/dashboard/reports", roles: ["FOUNDER","ADMIN","HR_MANAGER"] },
  { label: "Audit Logs", icon: File01Icon, href: "/dashboard/audit-logs", roles: ["FOUNDER","ADMIN","HR_MANAGER"] },
  { label: "My Profile", icon: UserIcon, href: "/dashboard/profile" },
  { label: "Settings", icon: Settings01Icon, href: "/dashboard/settings/system", roles: ["FOUNDER","ADMIN"] },
];

export const stats: Stat[] = [
  { label: "Total Employees", value: "48", note: "+3 this month", icon: UserGroupIcon, tone: "gold" },
  { label: "Present Today", value: "41", note: "85.4% attendance", icon: CheckmarkCircle01Icon, tone: "success" },
  { label: "On Leave", value: "4", note: "2 pending approval", icon: Calendar03Icon, tone: "warn" },
  { label: "Pending Actions", value: "9", note: "Needs review", icon: Clock01Icon, tone: "muted" },
];

export const attendanceRows: AttendanceRow[] = [
  { id: "MQ-012", name: "Aisha Rahman", dept: "Operations", checkIn: "09:04 AM", checkOut: "06:12 PM", hours: "9h 08m", status: "Present" },
  { id: "MQ-027", name: "Karan Mehta", dept: "Production", checkIn: "09:41 AM", checkOut: "—", hours: "—", status: "Missing checkout" },
  { id: "MQ-008", name: "Sana Sheikh", dept: "HR", checkIn: "09:12 AM", checkOut: "06:05 PM", hours: "8h 53m", status: "Present" },
  { id: "MQ-031", name: "Rohit Das", dept: "Finance", checkIn: "—", checkOut: "—", hours: "0h 00m", status: "On leave" },
  { id: "MQ-019", name: "Neha Kapoor", dept: "Creative", checkIn: "10:02 AM", checkOut: "05:36 PM", hours: "7h 34m", status: "Late" },
];

export const pendingActions: PendingAction[] = [
  { title: "Leave request", meta: "Rohit Das · 28–29 Dec", tag: "Leave", tagTone: "warn" },
  { title: "Missing checkout (Day 4)", meta: "Karan Mehta · Needs HR review", tag: "Attendance", tagTone: "danger" },
  { title: "Incentive approval", meta: "Aisha Rahman · ₹5,000", tag: "Incentive", tagTone: "gold" },
  { title: "Payroll review", meta: "December 2026 draft ready", tag: "Payroll", tagTone: "muted" },
];

export const weeklyAttendance = [
  { day: "Mon", present: 44, total: 48 },
  { day: "Tue", present: 46, total: 48 },
  { day: "Wed", present: 42, total: 48 },
  { day: "Thu", present: 45, total: 48 },
  { day: "Fri", present: 41, total: 48 },
  { day: "Sat", present: 38, total: 48 },
];








