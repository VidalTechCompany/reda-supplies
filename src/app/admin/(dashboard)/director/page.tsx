import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  FileText,
  MessageSquare,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";
import { getCurrentUserWithRBAC } from "@/lib/rbac/auth";

export const metadata = { title: "Director Dashboard" };

async function getStats() {
  if (!isSupabaseConfigured()) {
    return { branches: 0, employees: 0, customers: 0, quotations: 0, pendingApprovals: 0, complaints: 0, products: 0 };
  }
  const supabase = await createServerSupabaseClient();
  const [branches, employees, customers, quotations, approvals, complaints, products] = await Promise.all([
    supabase.from("branches").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("quote_requests").select("id", { count: "exact", head: true }),
    supabase.from("approval_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("crm_cases").select("id", { count: "exact", head: true }).eq("case_type", "COMPLAINT"),
    supabase.from("products").select("id", { count: "exact", head: true }),
  ]);
  return {
    branches: branches.count ?? 0,
    employees: employees.count ?? 0,
    customers: customers.count ?? 0,
    quotations: quotations.count ?? 0,
    pendingApprovals: approvals.count ?? 0,
    complaints: complaints.count ?? 0,
    products: products.count ?? 0,
  };
}

export default async function DirectorPage() {
  const [user, stats] = await Promise.all([getCurrentUserWithRBAC(), getStats()]);
  const firstName = user?.profile?.full_name?.split(" ")[0] ?? "Director";

  const kpis = [
    { label: "Branches", value: stats.branches, icon: Building2, hint: "Active locations" },
    { label: "Employees", value: stats.employees, icon: Users, hint: "Registered staff" },
    { label: "Customers", value: stats.customers, icon: Users, hint: "Registered profiles" },
    { label: "Quotations", value: stats.quotations, icon: FileText, hint: "Total requests" },
    { label: "Complaints", value: stats.complaints, icon: TriangleAlert, hint: "Logged cases" },
    { label: "Products", value: stats.products, icon: BarChart3, hint: "In catalogue" },
  ];

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Director Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Executive overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Company-wide business performance and oversight, {firstName}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/system/approvals" className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Review approvals ({stats.pendingApprovals})
          </Link>
        </div>
      </div>

      {!isSupabaseConfigured() && (
        <div className="rounded-lg border border-primary/30 bg-muted/50 p-4">
          <p className="text-sm font-semibold text-primary">Supabase is not connected yet</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
            <h2 className="text-sm font-semibold">Division performance</h2>
            <p className="text-xs text-muted-foreground">Tree Nursery, Seedlings, Farm Inputs</p>
          </div>
          <div className="p-5 text-sm text-muted-foreground">
            <p>Division-level reporting will populate here from verified data.</p>
            <Link href="/admin/products" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View products <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>
        <section className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Branch performance</h2>
            <p className="text-xs text-muted-foreground">Compare authorized branches</p>
          </div>
          <div className="p-5 text-sm text-muted-foreground">
            <p>Branch-level reporting will populate here from verified data.</p>
            <Link href="/admin/system/branches" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              Manage branches <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Quick access</h2>
          <p className="text-xs text-muted-foreground">Executive shortcuts</p>
        </div>
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
          {[
            { href: "/admin/quotes", label: "Quotations", icon: FileText },
            { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
            { href: "/admin/crm/complaints", label: "Complaints", icon: TriangleAlert },
            { href: "/admin/reports", label: "Reports", icon: BarChart3 },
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
