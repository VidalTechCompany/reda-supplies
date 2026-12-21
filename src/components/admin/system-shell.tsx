"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Bell,
  Building2,
  ChevronRight,
  ExternalLink,
  FileClock,
  FileText,
  Key,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Shield,
  Users,
  UserPlus,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/admin/theme-switcher";
import { signOut } from "@/app/admin/login/actions";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  query?: Record<string, string>;
};

type NavSection = { section: string; items: NavItem[] };

const SYSTEM_NAV: NavSection[] = [
  {
    section: "System Administration",
    items: [
      { href: "/admin/system", label: "Control Centre", icon: LayoutDashboard },
      { href: "/admin/system/user-management", label: "User Management", icon: Users },
      { href: "/admin/system/users/invite", label: "Invite Staff", icon: UserPlus },
      { href: "/admin/system/roles", label: "Role Management", icon: Shield },
      { href: "/admin/system/permissions", label: "Permissions", icon: Key },
      { href: "/admin/system/branches", label: "Branch Management", icon: Building2 },
      { href: "/admin/system/branch-access", label: "Branch Access", icon: Key },
      { href: "/admin/system/division-access", label: "Division Access", icon: Building2 },
      { href: "/admin/system/approvals", label: "Approvals", icon: FileText },
      { href: "/admin/system/access-reviews", label: "Access Reviews", icon: FileClock },
      { href: "/admin/system/audit-logs", label: "Audit Logs", icon: ScrollText },
      { href: "/admin/system/security-settings", label: "Security Settings", icon: Shield },
    ],
  },
];

export function SystemShell({
  user,
  children,
}: {
  user: { id: string; name: string; email: string | undefined; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const pathMatch = (href: string) =>
    href === "/admin/system" ? pathname === "/admin/system" : pathname === href || pathname.startsWith(href + "/");

  const isActive = (item: NavItem) => {
    if (!pathMatch(item.href)) return false;
    if (item.query) {
      const entries = Object.entries(item.query);
      if (entries.length === 0) return true;
      return entries.every(([key, value]) => searchParams.get(key) === value);
    }
    return true;
  };

  const current = SYSTEM_NAV.flatMap((group) =>
    group.items.map((item) => ({ ...item, section: group.section })),
  ).find((item) => isActive(item));

  const initials = user.name.slice(0, 2).toUpperCase();

  const nav = (
    <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="System Administration">
      {SYSTEM_NAV.map((group) => (
        <div key={group.section} className="mb-3 last:mb-0">
          <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/80">
            {group.section}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <Link
                    href={item.query && Object.keys(item.query).length > 0
                      ? `${item.href}?${new URLSearchParams(item.query).toString()}`
                      : item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-9 items-center gap-2.5 rounded px-2.5 text-[13px] transition-colors",
                      active
                        ? "bg-accent font-semibold text-accent-foreground"
                        : "text-muted-foreground hover:bg-subtle hover:text-foreground",
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden
                        className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-primary"
                      />
                    )}
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="space-y-1 border-t border-border p-2 pb-safe">
      <div className="flex items-center gap-2 rounded px-2 py-1.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
          {initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold leading-tight">{user.name}</span>
          <span className="block text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
            {user.role}
          </span>
        </span>
      </div>
      <Link
        href="/"
        className="flex h-8 items-center gap-2 rounded px-2 text-xs font-medium text-muted-foreground hover:bg-subtle hover:text-foreground"
      >
        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        View website
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="flex h-8 w-full items-center gap-2 rounded px-2 text-xs font-medium text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden />
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-card lg:flex">
        <Link href="/admin/system" className="flex h-14 items-center gap-2 border-b border-border px-4">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground">
            S
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-bold">Super Admin</span>
            <span className="block text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Control Centre
            </span>
          </span>
        </Link>
        {nav}
        {footer}
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-card px-3 lg:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open system menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-xs">
              <span className="hidden text-muted-foreground sm:inline">System</span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/60 sm:inline" aria-hidden />
              <span className="hidden truncate text-muted-foreground sm:inline">
                {current?.section ?? "System Administration"}
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/60 sm:inline" aria-hidden />
              <span className="truncate font-semibold text-foreground">
                {current?.label ?? "Control Centre"}
              </span>
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 rounded"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden />
            </Button>
            <ThemeSwitcher />
            <Button asChild variant="outline" size="sm" className="ml-1 h-8">
              <Link href="/">View site</Link>
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-3 py-4 pb-safe sm:px-5 lg:px-6 lg:py-5">{children}</main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col border-r border-border bg-card shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <span className="text-[13px] font-bold">Super Admin</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {nav}
            {footer}
          </div>
        </div>
      )}
    </div>
  );
}
