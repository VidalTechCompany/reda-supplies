"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronRight,
  ExternalLink,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Shield,
  Tags,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/admin/login/actions";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/news", label: "News & updates", icon: FileText },
  { href: "/admin/media", label: "Media library", icon: Images },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/quotes", label: "Quote requests", icon: FileText },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/admin/users", label: "Users & roles", icon: Shield },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/logs", label: "Activity logs", icon: FileText },
] as const;

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const nav = (
    <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Admin">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors",
            isActive(item.href)
              ? "bg-reda-primary text-reda-natural"
              : "text-muted-foreground hover:bg-reda-soft hover:text-foreground",
          )}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  const footer = (
    <div className="space-y-2 border-t border-border p-3 pb-safe">
      <div className="flex items-center gap-2 rounded-lg bg-reda-soft px-3 py-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-reda-primary text-xs font-bold text-reda-natural">
          {user.name.slice(0, 2).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold">{user.name}</span>
          <span className="block text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{user.role}</span>
        </span>
      </div>
      <Link
        href="/"
        className="flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ExternalLink className="h-4 w-4" />
        View website
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 text-xs font-medium text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-card lg:flex">
        <Link href="/admin" className="flex h-16 items-center gap-2 border-b border-border px-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-reda-primary text-xs font-bold text-reda-natural">
            R
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold">Reda Admin</span>
            <span className="block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Supplies</span>
          </span>
        </Link>
        {nav}
        {footer}
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-background/95 px-3 backdrop-blur lg:h-16 lg:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="touch-target h-10 w-10 rounded-lg lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-sm font-semibold lg:hidden">Reda Admin</span>
            <span className="hidden items-center gap-1 text-xs text-muted-foreground lg:flex">
              Dashboard
              <ChevronRight className="h-3 w-3" />
              <span className="font-medium text-foreground">
                {NAV.find((item) => isActive(item.href))?.label ?? "Overview"}
              </span>
            </span>
          </div>
          <Button asChild variant="outline" size="sm" className="h-9">
            <Link href="/">View site</Link>
          </Button>
        </header>

        <main className="mx-auto max-w-6xl px-3 py-4 pb-safe sm:px-5 lg:px-8 lg:py-6">{children}</main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-card shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <span className="text-sm font-bold">Reda Admin</span>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close menu">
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