import Link from "next/link";
import {
  ArrowRight,
  Clock,
  FileText,
  MessageSquare,
  Package,
  ShoppingBag,
  TrendingUp,
  TriangleAlert,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAdminEnquiries, getAdminProducts, getDashboardStats } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/admin/auth";

export const metadata = { title: "Overview" };

const STATUS_STYLES: Record<string, string> = {
  new: "bg-primary/10 text-primary",
  contacted: "bg-accent text-accent-foreground",
  quoted: "bg-accent text-accent-foreground",
  won: "bg-primary text-primary-foreground",
  closed: "bg-muted text-muted-foreground",
};

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  closed: "Closed",
};

export default async function AdminOverviewPage() {
  const [stats, enquiries, products] = await Promise.all([
    getDashboardStats(),
    getAdminEnquiries(),
    getAdminProducts(),
  ]);

  const lowStock = products.filter((product) => product.stock_quantity <= 10).slice(0, 6);
  const recentEnquiries = enquiries.slice(0, 6);
  const newEnquiryCount = stats.newEnquiries;
  const totalProducts = stats.products;
  const lowStockCount = stats.lowStock;
  const newQuoteCount = stats.newQuotes;

  const now = new Date();
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = now.toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const cards = [
    {
      label: "Products",
      value: totalProducts,
      href: "/admin/products",
      icon: Package,
      hint: "Live catalogue",
      tone: "primary",
    },
    {
      label: "New quotes",
      value: newQuoteCount,
      href: "/admin/quotes",
      icon: FileText,
      hint: "Awaiting response",
      tone: "accent",
    },
    {
      label: "New enquiries",
      value: newEnquiryCount,
      href: "/admin/enquiries",
      icon: MessageSquare,
      hint: "From customers",
      tone: "accent",
    },
    {
      label: "Low stock",
      value: lowStockCount,
      href: "/admin/products?availability=low",
      icon: TriangleAlert,
      hint: "Need restocking",
      tone: lowStockCount > 0 ? "destructive" : "muted",
    },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {dateLabel}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {greeting}, welcome back
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening with Reda Supplies today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="h-9">
            <Link href="/admin/products?new=1">
              <Package className="mr-2 h-4 w-4" />
              Add product
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-9">
            <Link href="/admin/news?new=1">
              <FileText className="mr-2 h-4 w-4" />
              Write update
            </Link>
          </Button>
        </div>
      </div>

      {!isSupabaseConfigured() && (
        <div className="rounded-lg border border-primary/30 bg-muted/50 p-4">
          <p className="text-sm font-semibold text-primary">Supabase is not connected yet</p>
          <p className="mt-1 text-sm text-foreground/80">
            Add <code className="rounded bg-background px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="rounded bg-background px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your
            environment, then run the migrations in <code className="rounded bg-background px-1.5 py-0.5 text-xs">supabase/migrations</code>.
            Until then the dashboard shows empty data and no changes are saved.
          </p>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group relative overflow-hidden rounded-lg border border-border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight">{card.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    card.tone === "primary"
                      ? "bg-primary/10 text-primary"
                      : card.tone === "destructive"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-accent text-accent-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                View details
                <ArrowRight className="h-3 w-3" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Activity + alerts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Recent enquiries */}
        <section className="lg:col-span-2 rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">Recent enquiries</h2>
              <p className="text-xs text-muted-foreground">Latest customer messages</p>
            </div>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <MessageSquare className="h-8 w-8 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium">No enquiries yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Customer messages will appear here when they come in.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recentEnquiries.map((enquiry) => (
                <li key={enquiry.id} className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-medium">{enquiry.full_name}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          STATUS_STYLES[enquiry.status] ?? "bg-muted text-muted-foreground"
                        }`}
                      >
                        {STATUS_LABELS[enquiry.status] ?? enquiry.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {enquiry.product || enquiry.location || enquiry.phone}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground/70">
                      <Clock className="h-3 w-3" />
                      {new Date(enquiry.created_at).toLocaleString("en-KE", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Low stock */}
        <section className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">Low stock</h2>
              <p className="text-xs text-muted-foreground">Products running low</p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Manage
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <TrendingUp className="h-8 w-8 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium">Stock levels look healthy</p>
              <p className="mt-1 text-xs text-muted-foreground">
                All products are above the minimum threshold.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/40">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                    <ShoppingBag className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
                    {product.stock_quantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Quick actions */}
      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Quick actions</h2>
          <p className="text-xs text-muted-foreground">Common tasks you might need</p>
        </div>
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
          {[
            { href: "/admin/products?new=1", label: "Add product", icon: Package },
            { href: "/admin/news?new=1", label: "Write update", icon: FileText },
            { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
            { href: "/admin/settings", label: "Settings", icon: TrendingUp },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-center gap-3 rounded-lg border border-border bg-background p-3 transition-all hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
