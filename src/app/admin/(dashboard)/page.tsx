import Link from "next/link";
import { AlertTriangle, ArrowRight, FileText, MessagesSquare, Package } from "lucide-react";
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

export default async function AdminOverviewPage() {
  const [stats, enquiries, products] = await Promise.all([
    getDashboardStats(),
    getAdminEnquiries(),
    getAdminProducts(),
  ]);

  const lowStock = products.filter((product) => product.stock_quantity <= 10).slice(0, 5);
  const cards = [
    { label: "Products", value: stats.products, href: "/admin/products", icon: Package },
    { label: "New quotes", value: stats.newQuotes, href: "/admin/quotes", icon: FileText },
    { label: "New enquiries", value: stats.newEnquiries, href: "/admin/enquiries", icon: MessagesSquare },
    {
      label: "Low stock",
      value: stats.lowStock,
      href: "/admin/products?availability=low",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Manage products, updates and customer enquiries.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="h-9 flex-1 sm:flex-none">
            <Link href="/admin/products?new=1">Add product</Link>
          </Button>
          <Button asChild variant="outline" className="h-9 flex-1 sm:flex-none">
            <Link href="/admin/news?new=1">Write update</Link>
          </Button>
        </div>
      </div>

      {!isSupabaseConfigured() && (
        <div className="admin-panel border-primary/30 bg-muted p-3.5">
          <p className="text-[13px] font-semibold text-primary">Supabase is not connected yet</p>
          <p className="mt-1 text-[13px] text-foreground/80">
            Add <code className="rounded bg-muted px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="rounded bg-muted px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your
            environment, then run the migrations in <code className="rounded bg-muted px-1">supabase/migrations</code>.
            Until then the dashboard shows empty data and no changes are saved.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="admin-panel flex items-start justify-between gap-3 p-4 transition-colors hover:border-primary/40"
            >
              <div className="min-w-0">
                <p className="text-xl font-bold leading-none tracking-tight">{card.value}</p>
                <p className="mt-1.5 truncate text-xs text-muted-foreground">{card.label}</p>
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="admin-panel">
          <div className="admin-panel-header">
            <h2 className="admin-panel-title">Recent enquiries</h2>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-success hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {enquiries.slice(0, 5).map((enquiry) => (
                <li key={enquiry.id} className="flex items-start gap-3 px-3.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{enquiry.full_name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {enquiry.product || enquiry.location || enquiry.phone}
                    </p>
                  </div>
                  <span
                    className={`admin-status shrink-0 ${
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

        <section className="admin-panel">
          <div className="admin-panel-header">
            <h2 className="admin-panel-title">Low stock</h2>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-success hover:underline"
            >
              Manage <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">
              Stock levels look healthy.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-3.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <span className="admin-status shrink-0 bg-destructive/10 text-destructive">
                    {product.stock_quantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <h2 className="admin-panel-title">Quick actions</h2>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3.5 sm:grid-cols-4">
          {[
            { href: "/admin/products?new=1", label: "Add product" },
            { href: "/admin/news?new=1", label: "Write update" },
            { href: "/admin/enquiries", label: "Enquiries" },
            { href: "/admin/settings", label: "Settings" },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex h-11 items-center justify-center rounded border border-border bg-background px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}