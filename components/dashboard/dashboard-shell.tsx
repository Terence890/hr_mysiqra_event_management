"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Logout01Icon, Menu01Icon, Moon01Icon, Notification01Icon, QrCodeIcon, Search01Icon, Sun01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { logoutAction } from "@/app/actions/auth";
import { navItems } from "./data";
import type { DashboardUser } from "./types";

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid size-10 place-items-center rounded-xl bg-gold text-[#1A1408] shadow-[0_0_0_1px_rgba(212,165,74,0.35),0_8px_24px_rgba(212,165,74,0.25)]">
        <span className="font-heading text-lg font-bold tracking-tight">M</span>
        <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-gold-light ring-2 ring-sidebar" />
      </div>
      <div className="leading-none">
        <div className="font-heading text-[15px] font-semibold tracking-[0.18em] text-foreground">MYSIQRA</div>
        <div className="mt-1 text-[10px] font-medium tracking-[0.28em] text-muted-foreground">HRMS</div>
      </div>
    </div>
  );
}

function SidebarContent({ user, onNavigate }: { user: DashboardUser; onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = navItems.filter((i) => !i.roles || i.roles.includes(user.role));
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center px-5 py-5"><BrandMark /></div>
      <div className="shrink-0 px-4 pb-2"><p className="px-2 text-[10px] font-semibold tracking-[0.22em] text-muted-foreground/80">WORKSPACE</p></div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-1">
        {items.map((item) => {
          const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.label} href={item.href} onClick={onNavigate}
              className={cn("group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active ? "bg-gold/12 text-foreground ring-1 ring-gold/20" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
              <span className={cn("grid size-8 place-items-center rounded-lg transition-colors", active ? "bg-gold text-[#1A1408]" : "bg-transparent text-muted-foreground group-hover:text-foreground")}>
                <HugeiconsIcon icon={item.icon} size={18} strokeWidth={1.8} />
              </span>
              <span className="flex-1 text-left font-medium">{item.label}</span>
              {item.badge ? <span className={cn("rounded-md px-2 py-0.5 text-[10px] font-semibold tabular-nums", active ? "bg-gold/20 text-gold-dark dark:text-gold-light" : "bg-muted text-muted-foreground")}>{item.badge}</span> : null}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-sidebar-border/80 p-3">
        <Link href={["FOUNDER","ADMIN","HR_MANAGER"].includes(user.role) ? "/dashboard/settings/attendance" : "/dashboard/attendance"} onClick={onNavigate} className="mb-3 flex items-center gap-3 rounded-xl border border-gold/15 bg-gold/[0.06] px-3 py-2.5 transition-colors hover:border-gold/30">
          <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-gold/15 text-gold ring-1 ring-gold/20"><HugeiconsIcon icon={QrCodeIcon} size={16} strokeWidth={1.8} /></div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">QR attendance</p>
            <p className="truncate text-[11px] text-muted-foreground">GPS check-in setup</p>
          </div>
        </Link>

        <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-card/50 px-3 py-2.5">
          <Link href="/dashboard/profile" onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar className="size-9 rounded-xl after:rounded-xl">
              {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} className="rounded-xl object-cover" /> : null}
              <AvatarFallback className="rounded-xl bg-gold/15 text-gold-dark dark:text-gold-light font-semibold">{user.initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.roleLabel}</p>
            </div>
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Log out" title="Log out">
              <HugeiconsIcon icon={Logout01Icon} size={17} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ user, children }: { user: DashboardUser; children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const isDark = mounted ? theme === "dark" : true;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {mobileOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 flex h-dvh w-[290px] max-w-[85vw] flex-col overflow-hidden border-r border-sidebar-border bg-sidebar shadow-2xl">
            <button type="button" onClick={() => setMobileOpen(false)} className="absolute right-3 top-4 z-10 grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground lg:hidden" aria-label="Close menu">✕</button>
            <SidebarContent user={user} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[290px] shrink-0 border-r border-sidebar-border bg-sidebar lg:flex lg:flex-col">
          <SidebarContent user={user} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
              <button type="button" className="relative z-50 grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground active:bg-accent lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                <HugeiconsIcon icon={Menu01Icon} size={20} />
              </button>
              <div className="hidden items-center gap-2 rounded-xl border border-border bg-card/70 px-3 py-2 text-sm text-muted-foreground md:flex md:min-w-[260px] lg:min-w-[340px]">
                <HugeiconsIcon icon={Search01Icon} size={17} className="shrink-0" />
                <input className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/80 outline-none" placeholder="Search employees, attendance, payroll..." aria-label="Search" />
              </div>
              <div className="ml-auto flex items-center gap-2 sm:gap-3">
                <div className="hidden text-right md:block">
                  <p className="text-xs font-medium text-foreground">MYSIQRA Event Productions</p>
                  <p className="text-[11px] text-muted-foreground">Asia/Kolkata · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</p>
                </div>
                <button onClick={() => setTheme(isDark ? "light" : "dark")} className="grid size-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-gold/30 hover:text-gold" aria-label="Toggle theme">
                  <HugeiconsIcon icon={isDark ? Sun01Icon : Moon01Icon} size={19} />
                </button>
                <Link href="/dashboard/notifications" className="relative grid size-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-gold/30 hover:text-foreground" aria-label="Notifications">
                  <HugeiconsIcon icon={Notification01Icon} size={19} />
                </Link>
                <div className="hidden h-8 w-px bg-border sm:block" />
                <Link href="/dashboard/profile" className="flex items-center gap-2 rounded-xl border border-border bg-card p-1.5 pr-3 hover:border-gold/30">
                  <Avatar className="size-7 rounded-lg after:rounded-lg">
                    {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} className="rounded-lg object-cover" /> : null}
                    <AvatarFallback className="rounded-lg bg-gold/15 text-[11px] font-semibold text-gold-dark dark:text-gold-light">{user.initials}</AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium leading-none">{user.name.split(" ")[0]}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{user.roleLabel}</p>
                  </div>
                </Link>
              </div>
            </div>
          </header>
          <main className="brand-glow flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}






