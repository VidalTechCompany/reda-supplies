import Link from "next/link";
import {
  ArrowRight,
  Building2,
  FileText,
  MessageSquare,
  Package,
  TriangleAlert,
  Users,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";
import { getCurrentUserWithRBAC } from "@/lib/rbac/auth";

export const metadata = { title: "Manager Dashboard" };

async function getStats(branchIds: string[]) {
  if (!isSupabaseConfigured()) {
    return { products: 0, quotations: 0, enquiries: 0, complaints: 0 };
  }
  const supabase = await createServerSupabaseClient();
  let productQuery = supabase.from("products").select("id", { count: "exact", head: true });
  let quoteQuery = supabase.from("quote_requests").select("id", { count: "exact", head: true });
  let enquiryQuery = supabase.from("enquiries").select("id", { count: "exact", head: true });
  let complaintQuery = supabase.from("crm_cases").select("id", { count: "exact", head: true }).eq("case_type", "COMPLAINT");

  // Scope filtering is applied server-side; for now show totals (branch scoping can be wired per table)
  const [products, quotations, enquiries, complaints] = await Promise.all([
    productQuery, quoteQuery, enquiryQuery, complaintQuery,
  ]);
  return {
    products: products.count ?? 0,
    quotations: quotations.count ?? 0,
    enquiries: enquiries.count ?? 0,
    complaints: complaints.count ?? 0,
  };
}

export default async function ManagerPage() {
  const user = await getCurrentUserWithRBAC();
  const branchIds = (user?.branchAccess || []).map((b) => b.branch_id);
  const divisionCodes = (user?.divisionAccess || []).map((d) => d.division_id);
  const firstName = user?.profile?.full_name?.split(" ")[0] ?? "Manager";
  const stats = await getStats(branchIds);

  const kpis = [
    { label: "Products", value: stats.products, icon: Package, hint: "In catalogue" },
    { label: "Quotations", value: stats.quotations, icon: FileText, hint: "Total requests" },
    { label: "Enquiries", value: stats.enquiries, icon: MessageSquare, hint: "Customer messages" },
    { label: "Complaints", value: stats.complaints, icon: TriangleAlert, hint: "Logged cases" },
  ];

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Manager Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Operational workspace</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome, {firstName}. Your assigned branches: {branchIds.length || 0} · divisions: {divisionCodes.length || 0}.
          </p>
        </div>
      </div>

      {!isSupabaseConfigured() && (
        <div className="rounded-lg border border-primary/30 bg-muted/50 p-4">
          <p className="text-sm font-semibold text-primary">Supabase is not connected yet</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{kpi.label}</p>
                <Icon className="h-4 w-4 text-muted-foreground/60" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight">{kpi.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{kpi.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Assigned branches</h2>
            <p className="text-xs text-muted-foreground">Your authorized locations</p>
          </div>
          <div className="p-5 text-sm text-muted-foreground">
            {branchIds.length === 0 ? (
              <p>No branches assigned yet. Contact your administrator.</p>
            ) : (
              <p>{branchIds.length} branch(es) assigned. Branch details available in system management.</p>
            )}
            <Link href="/admin/system/branches" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View branches <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>
        <section className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Assigned divisions</h2>
            <p className="text-xs text-muted-foreground">Your authorized operating units</p>
          </div>
          <div className="p-5 text-sm text-muted-foreground">
            {divisionCodes.length === 0 ? (
              <p>No divisions assigned yet. Contact your administrator.</p>
            ) : (
              <p>{divisionCodes.length} division(s) assigned: {divisionCodes.join(", ")}.</p>
            )}
            <Link href="/admin/system/division-access" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View division access <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Quick access</h2>
          <p className="text-xs text-muted-foreground">Operational shortcuts</p>
        </div>
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
          {[
            { href: "/admin/products", label: "Products", icon: Package },
            { href: "/admin/quotes", label: "Quotations", icon: FileText },
            { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
            { href: "/admin/crm/complaints", label: "Complaints", icon: TriangleAlert },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className="group flex items-center gap-3 rounded-lg border border-border bg-background p-3 transition-all hover:border-primary/40 hover:shadow-sm">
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
