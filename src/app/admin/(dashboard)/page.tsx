import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  MessageSquare,
  Package,
  Plus,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAdminEnquiries, getAdminProducts, getDashboardStats } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/admin/auth";

export const metadata = { title: "Overview" };

const STATUS_STYLES: Record<string, string> = {
  new: "bg-reda-accent/20 text-reda-primary",
  contacted: "bg-reda-soft text-reda-growth",
  quoted: "bg-reda-soft text-reda-growth",
  won: "bg-reda-primary text-reda-natural",
  closed: "bg-muted text-muted-foreground",
};

export default async function AdminOverviewPage() {
  const [stats, enquiries, products] = await Promise.all([
    getDashboardStats(),
    getAdminEnquiries(),
    getAdminProducts(),
  ]);

  const lowStock = products.filter((product) => product.stock_quantity <= 10).slice(0, 5);
  const cards = [
    { label: "Products", value: stats.products, icon: Package, href: "/admin/products" },
    { label: "New quotes", value: stats.newQuotes, icon: FileText, href: "/admin/quotes" },
    { label: "New enquiries", value: stats.newEnquiries, icon: MessageSquare, href: "/admin/enquiries" },
    { label: "Low stock", value: stats.lowStock, icon: AlertTriangle, href: "/admin/products" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage products, updates and customer enquiries from your phone.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="h-10 flex-1 sm:flex-none">
            <Link href="/admin/products?new=1">
              <Plus className="mr-1.5 h-4 w-4" />
              Add product
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-10 flex-1 sm:flex-none">
            <Link href="/admin/news?new=1">
              <Plus className="mr-1.5 h-4 w-4" />
              Write update
            </Link>
          </Button>
        </div>
      </div>

      {!isSupabaseConfigured() && (
        <div className="rounded-2xl border border-reda-accent/40 bg-reda-soft p-4">
          <p className="font-semibold text-reda-primary">Supabase is not connected yet</p>
          <p className="mt-1 text-sm text-reda-charcoal/80">
            Add <code className="rounded bg-white/60 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="rounded bg-white/60 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your
            environment, then run the migrations in <code className="rounded bg-white/60 px-1">supabase/migrations</code>.
            Until then the dashboard shows empty data and no changes are saved.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-reda-growth/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-reda-soft text-reda-primary">
                <card.icon className="h-4 w-4" />
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-2xl font-bold leading-none">{card.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-semibold text-reda-growth">
              View all
            </Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {enquiries.slice(0, 5).map((enquiry) => (
                <li key={enquiry.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{enquiry.full_name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {enquiry.product || enquiry.location || enquiry.phone}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                      STATUS_STYLES[enquiry.status] ?? "bg-muted text-muted-foreground"
                    }`}
                  >
                    {enquiry.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border/70 bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Low stock</h2>
            <Link href="/admin/products" className="text-xs font-semibold text-reda-growth">
              Manage
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">Stock levels look healthy.</p>
          ) : (
            <ul className="divide-y divide-border">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-bold text-destructive">
                    {product.stock_quantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-border/70 bg-card p-4">
        <h2 className="text-sm font-semibold">Quick actions</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { href: "/admin/products?new=1", label: "Add product", icon: Package },
            { href: "/admin/news?new=1", label: "Write update", icon: FileText },
            { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
            { href: "/admin/settings", label: "Settings", icon: Settings },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border border-border/70 bg-background px-2 py-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              <action.icon className="h-4 w-4" />
              {action.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}