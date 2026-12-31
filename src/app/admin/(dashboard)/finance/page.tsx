import Link from "next/link";
import { ArrowRight, Banknote, CreditCard, Receipt } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";
import { getCurrentUserWithRBAC } from "@/lib/rbac/auth";

export const metadata = { title: "Finance Workspace" };

async function getStats() {
  if (!isSupabaseConfigured()) return { quotes: 0, orders: 0 };
  const supabase = await createServerSupabaseClient();
  const [quotes, orders] = await Promise.all([
    supabase.from("quote_requests").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
  ]);
  return { quotes: quotes.count ?? 0, orders: orders.count ?? 0 };
}

export default async function FinancePage() {
  const [user, stats] = await Promise.all([getCurrentUserWithRBAC(), getStats()]);
  const firstName = user?.profile?.full_name?.split(" ")[0] ?? "Finance";

  return (
    <div className="space-y-6 pb-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Finance Workspace</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Payments &amp; reconciliation</h1>
        <p className="mt-1 text-sm text-muted-foreground">Welcome, {firstName}. Manage payment verification, allocation and reporting.</p>
      </div>
      {!isSupabaseConfigured() && <div className="rounded-lg border border-primary/30 bg-muted/50 p-4"><p className="text-sm font-semibold text-primary">Supabase is not connected yet</p></div>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { label: "Quotations", value: stats.quotes, icon: Receipt, href: "/admin/quotes" },
          { label: "Orders", value: stats.orders, icon: Banknote, href: "/admin/quotes" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Link key={k.label} href={k.href} className="group rounded-lg border border-border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-md">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{k.label}</p>
                <Icon className="h-4 w-4 text-muted-foreground/60" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight">{k.value}</p>
            </Link>
          );
        })}
      </div>
      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4"><h2 className="text-sm font-semibold">Quick access</h2></div>
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
          {[
            { href: "/admin/quotes", label: "Quotations", icon: Receipt },
            { href: "/admin/reports", label: "Reports", icon: CreditCard },
            { href: "/admin/settings", label: "Settings", icon: CreditCard },
            { href: "/admin/system/audit-logs", label: "Audit logs", icon: CreditCard },
          ].map((a) => {
            const Icon = a.icon;
            return (
              <Link key={a.href} href={a.href} className="group flex items-center gap-3 rounded-lg border border-border bg-background p-3 transition-all hover:border-primary/40 hover:shadow-sm">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="h-4 w-4" /></div>
                <span className="text-sm font-medium">{a.label}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
