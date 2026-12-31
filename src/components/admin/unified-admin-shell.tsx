"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  Building2,
  ChevronRight,
  ExternalLink,
  FileClock,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Images,
  Key,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  LogOut,
  Menu,
  MessagesSquare,
  Newspaper,
  Package,
  PackageSearch,
  ReceiptText,
  Ruler,
  ScrollText,
  Settings,
  Shield,
  Sprout,
  Star,
  Tags,
  Trees,
  Truck,
  Upload,
  QrCode,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { NotificationBell } from "@/components/admin/notification-bell";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/admin/theme-switcher";
import { signOut } from "@/app/admin/login/actions";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  query?: Record<string, string>;
  requireSuperAdmin?: boolean;
};

type NavSection = { section: string; items: NavItem[] };

const NAV: NavSection[] = [
  {
    section: "Dashboard",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/reports", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    section: "Product Management",
    items: [
      { href: "/admin/products", label: "All Products", icon: Package, query: {} },
      { href: "/admin/products", label: "Tree Nursery", icon: Trees, query: { group: "trees" } },
      { href: "/admin/products", label: "Seedlings", icon: Sprout, query: { group: "seedlings" } },
      { href: "/admin/products", label: "Farm Inputs", icon: Boxes, query: { group: "inputs" } },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      {
        href: "/admin/products",
        label: "Product Availability",
        icon: PackageSearch,
        query: { availability: "low" },
      },
    ],
  },
  {
    section: "Content Management",
    items: [
      { href: "/admin/news", label: "News & Updates", icon: Newspaper },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon },
      { href: "/admin/gallery", label: "Gallery", icon: Images },
    ],
  },
  {
    section: "Master Data",
    items: [
      { href: "/admin/master/items", label: "Item Master", icon: Package },
      { href: "/admin/master/uoms", label: "UOM Master", icon: Ruler },
      { href: "/admin/master/prices", label: "Price Master", icon: Tags },
      { href: "/admin/master/price-lists", label: "Price Lists", icon: ListChecks },
      { href: "/admin/master/suppliers", label: "Suppliers", icon: Truck },
      { href: "/admin/master/subgroups", label: "Subgroups", icon: FolderTree },
      { href: "/admin/master/tax-codes", label: "Tax Codes", icon: ReceiptText },
      { href: "/admin/master/import", label: "Bulk Import", icon: Upload },
      { href: "/admin/master/price-import", label: "Price List Import", icon: Upload },
      { href: "/admin/master/import-history", label: "Import History", icon: FileClock },
    ],
  },
  {
    section: "Business Operations",
    items: [
      { href: "/admin/quotes", label: "Quote Requests", icon: FileText },
      { href: "/admin/enquiries", label: "Enquiries", icon: MessagesSquare },
    ],
  },
  {
    section: "CRM",
    items: [
      { href: "/admin/crm/customers", label: "Customer Directory", icon: Users },
      { href: "/admin/crm/interactions", label: "Interactions", icon: MessagesSquare },
      { href: "/admin/crm/cases", label: "Service Cases", icon: FileText },
      { href: "/admin/crm/complaints", label: "Complaints", icon: AlertTriangle },
      { href: "/admin/crm/feedback", label: "Feedback", icon: Star },
      { href: "/admin/crm/improvements", label: "Improvement Register", icon: Lightbulb },
      { href: "/admin/crm/surveys", label: "Surveys", icon: ListChecks },
    ],
  },
  {
    section: "QR Code Management",
    items: [
      { href: "/admin/qr-management", label: "Overview", icon: QrCode },
      { href: "/admin/qr-management/generate", label: "Generate", icon: QrCode },
      { href: "/admin/qr-management/all", label: "All QR Codes", icon: QrCode },
      { href: "/admin/qr-management/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/qr-management/branches", label: "Branches", icon: Building2 },
      { href: "/admin/qr-management/print-centre", label: "Print Centre", icon: FileText },
      { href: "/admin/qr-management/settings", label: "Settings", icon: Settings },
    ],
  },
  {
    section: "Administration",
    items: [
      { href: "/admin/users", label: "Users & Roles", icon: Users },
      { href: "/admin/settings", label: "Website Settings", icon: Settings },
      { href: "/admin/logs", label: "Activity Logs", icon: ScrollText },
      { href: "/admin/master/audit-logs", label: "Audit Logs", icon: FileClock },
    ],
  },
  {
    section: "System Administration",
    items: [
      { href: "/admin/system", label: "Control Centre", icon: LayoutDashboard, requireSuperAdmin: true },
      { href: "/admin/system/user-management", label: "User Management", icon: Users, requireSuperAdmin: true },
      { href: "/admin/system/users/invite", label: "Invite Staff", icon: UserPlus, requireSuperAdmin: true },
      { href: "/admin/system/roles", label: "Role Management", icon: Shield, requireSuperAdmin: true },
      { href: "/admin/system/permissions", label: "Permissions", icon: Key, requireSuperAdmin: true },
      { href: "/admin/system/branches", label: "Branch Management", icon: Building2, requireSuperAdmin: true },
      { href: "/admin/system/branch-access", label: "Branch Access", icon: Key, requireSuperAdmin: true },
      { href: "/admin/system/division-access", label: "Division Access", icon: Building2, requireSuperAdmin: true },
      { href: "/admin/system/approvals", label: "Approvals", icon: FileText, requireSuperAdmin: true },
      { href: "/admin/system/access-reviews", label: "Access Reviews", icon: FileClock, requireSuperAdmin: true },
      { href: "/admin/system/audit-logs", label: "Audit Logs", icon: ScrollText, requireSuperAdmin: true },
      { href: "/admin/system/security-settings", label: "Security Settings", icon: Shield, requireSuperAdmin: true },
    ],
  },
];

export interface UnifiedAdminShellProps {
  user: {
    id: string;
    name: string;
    email: string | undefined;
    role: string;
    isSuperAdmin: boolean;
  };
  children: React.ReactNode;
}

export function UnifiedAdminShell({
  user,
  children,
}: UnifiedAdminShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const pathMatch = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

  const isActive = (item: NavItem) => {
    if (!pathMatch(item.href)) return false;
    if (item.query) {
      const entries = Object.entries(item.query);
      if (entries.length === 0) return true;
      return entries.every(([key, value]) => searchParams.get(key) === value);
    }
    return true;
  };

  const current = NAV.flatMap((group) =>
    group.items.map((item) => ({ ...item, section: group.section })),
  ).find((item) => isActive(item));

  const initials = user.name.slice(0, 2).toUpperCase();

  const nav = (
    <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Admin Navigation">
      {NAV.map((group) => {
        // Hide System Administration section entirely for non-super-admin users
        if (group.section === "System Administration" && !user.isSuperAdmin) {
          return null;
        }
        // Filter items: hide requireSuperAdmin items for non-super-admin
        const visibleItems = user.isSuperAdmin
          ? group.items
          : group.items.filter((item) => !item.requireSuperAdmin);
        if (visibleItems.length === 0) return null;
        return (
          <div key={group.section} className="mb-3 last:mb-0">
            <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/80">
              {group.section}
            </p>
            <ul className="space-y-0.5">
              {visibleItems.map((item) => {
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
        );
      })}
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
        <Link href="/admin" className="flex h-14 items-center gap-2 border-b border-border px-4">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground">
            {user.isSuperAdmin ? "S" : "R"}
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-bold">
              {user.isSuperAdmin ? "Super Admin" : "Reda Admin"}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Supplies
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
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-xs">
              <span className="hidden text-muted-foreground sm:inline">Admin</span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/60 sm:inline" aria-hidden />
              <span className="hidden truncate text-muted-foreground sm:inline">
                {current?.section ?? "Dashboard"}
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/60 sm:inline" aria-hidden />
              <span className="truncate font-semibold text-foreground">
                {current?.label ?? "Overview"}
              </span>
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <NotificationBell />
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
              <span className="text-[13px] font-bold">
                {user.isSuperAdmin ? "Super Admin" : "Reda Admin"}
              </span>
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
