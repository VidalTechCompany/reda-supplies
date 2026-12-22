"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, lazy } from "react";
import { usePathname } from "next/navigation";
import { Menu, Phone, ShoppingCart, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/components/cart-provider";
import { formatKES } from "@/lib/data";
import { CONTACT, PRIMARY_NAV } from "@/lib/pwa/constants";
import { ThemeToggle } from "@/components/theme-toggle";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const InstallButton = lazy(() =>
  import("@/components/pwa/install-button").then((mod) => ({ default: mod.InstallButton }))
);

function InstallButtonSkeleton() {
  return null;
}

const btnPrimary = "btn-shine h-12 w-full inline-flex items-center justify-center rounded text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90";
const btnOutline = "inline-flex h-12 w-full items-center justify-center rounded border border-input bg-background text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function Navbar() {
  const pathname = usePathname();
  const { items, itemCount, removeItem } = useCart();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div
        className="h-[3px] w-full"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--reda-primary), var(--reda-accent), var(--reda-growth))",
        }}
      />
      <div className="border-b border-border/70 bg-background/90 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 md:h-20 lg:px-8">
          <Link href="/" className="group flex min-w-0 items-center gap-2" aria-label="Reda Supplies home">
            <Image
              src="/reda logo.png"
              alt="Reda Supplies logo"
              className="h-9 w-auto shrink-0 transition-transform duration-500 group-hover:scale-105 md:h-11"
              width={611}
              height={408}
              priority
            />
            <span className="hidden flex-col leading-none min-[380px]:flex">
              <span className="brand-serif text-lg font-bold tracking-tight text-foreground md:text-2xl">
                REDA
              </span>
              <span className="brand-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-success md:text-xs">
                Supplies
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
            {PRIMARY_NAV.filter((l) => l.href !== "/team").map((link) => (
              <Link
                key={link.name}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "group relative py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
                  isActive(link.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {link.name}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-success transition-transform duration-300 group-hover:scale-x-100",
                    isActive(link.href) && "scale-x-100",
                  )}
                />
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Link href="/quote" className={cn("btn-shine hidden h-10 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.14em] sm:inline-flex")}>
              Request a Quote
            </Link>

            <a href={`tel:${CONTACT.phonePrimary}`} className="touch-target h-10 w-10 rounded-full text-success hover:bg-accent sm:hidden" aria-label="Call Reda Supplies">
              <Phone className="h-5 w-5" />
            </a>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  aria-label={`Shopping cart, ${itemCount} items`}
                  className="relative h-10 gap-2 rounded-full border-border/70 bg-background/60 px-3 backdrop-blur hover:bg-accent"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] sm:inline">
                    Cart
                  </span>
                  {itemCount > 0 && (
                    <Badge className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-border/60 bg-primary px-1 text-[10px] text-primary-foreground shadow-md">
                      {itemCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
                <SheetHeader className="border-b border-border px-5 pb-3 pt-5">
                  <SheetTitle className="display-font text-lg font-semibold">Shopping Cart</SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto p-5">
                  {items.length === 0 ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                      <p className="mb-3">Your cart is empty.</p>
                      <Link href="/products" className="inline-flex h-9 items-center justify-center rounded px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90">
                        Browse Seedlings
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {items.map((item) => (
                        <div
                          key={`${item.id}::${item.variant}`}
                          className="flex items-center gap-3 border-b border-border/60 pb-4 last:border-0 last:pb-0"
                        >
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border">
                            <Image
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                              fill
                              sizes="64px"
                              loading="lazy"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{item.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.variant !== "Standard" ? `${item.variant} · ` : ""}
                              {formatKES(item.price)} × {item.quantity} {item.unit}
                            </p>
                            {item.unavailableReason && (
                              <p className="text-[11px] font-semibold text-destructive">Unavailable</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id, item.variant)}
                            className="touch-target flex items-center justify-center rounded-full px-2 text-muted-foreground hover:text-primary"
                            aria-label={`Remove ${item.name}`}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {items.length > 0 && (
                  <div className="border-t border-border bg-card/80 p-5 pb-safe">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Subtotal</span>
                      <span className="text-sm font-semibold">
                        {formatKES(items.reduce((sum, i) => sum + i.price * i.quantity, 0))}
                      </span>
                    </div>
                    <Link href="/quote" className={btnPrimary}>
                      Request a quote
                    </Link>
                  </div>
                )}
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                  className="touch-target h-10 w-10 rounded-full hover:bg-accent md:hidden"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="flex w-[86%] max-w-xs flex-col p-0">
                <SheetHeader className="border-b border-border px-5 pb-3 pt-5">
                  <SheetTitle className="brand-serif text-lg font-semibold">Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Mobile">
                  {PRIMARY_NAV.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={cn(
                        "flex min-h-[48px] items-center rounded-lg px-3 text-base font-medium transition-colors",
                        isActive(link.href)
                          ? "bg-accent text-primary"
                          : "text-foreground hover:bg-accent/60",
                      )}
                    >
                      {link.name}
                    </Link>
                  ))}
                </nav>
                <div className="space-y-3 border-t border-border p-4 pb-safe">
                  <div className="flex items-center justify-between rounded-lg border border-border px-3 py-1.5">
                    <span className="text-sm font-medium text-foreground">Theme</span>
                    <ThemeToggle />
                  </div>
                  <Link href="/quote" className={btnPrimary}>
                    Request a Quote
                  </Link>
                  <a href={`tel:${CONTACT.phonePrimary}`} className={btnOutline}>
                    Call {CONTACT.phoneDisplay}
                  </a>
                    <ErrorBoundary fallback={<InstallButtonSkeleton />}>
                      <Suspense fallback={<InstallButtonSkeleton />}>
                        <InstallButton variant="outline" className="w-full" label="Install app" />
                      </Suspense>
                    </ErrorBoundary>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;