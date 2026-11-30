"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Sprout, Newspaper, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { PUBLIC_NAV } from "@/lib/pwa/constants";

const ICONS = {
  "/": Home,
  "/products": Sprout,
  "/news": Newspaper,
  "/contact": Phone,
} as const;

export function BottomNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur-lg pb-safe md:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {PUBLIC_NAV.map((item) => {
          const Icon = ICONS[item.href as keyof typeof ICONS] ?? Home;
          const active = isActive(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors",
                  active ? "text-reda-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                    active && "bg-reda-soft",
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                </span>
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}