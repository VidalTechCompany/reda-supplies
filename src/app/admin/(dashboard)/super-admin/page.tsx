import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ClipboardList,
  FileCheck,
  KeyRound,
  ShieldCheck,
  Users,
  Activity,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";
import { getCurrentUserWithRBAC } from "@/lib/rbac/auth";

export const metadata = { title: "Super Admin Control Centre" };

async function getStats() {
  if (!isSupabaseConfigured()) {
    return { employees: 0, branches: 0, roles: 0, permissions: 0, pendingApprovals: 0, accessReviews: 0, auditLogs: 0 };
  }
  const supabase = await createServerSupabaseClient();
  const [employees, branches, roles, permissions, approvals, reviews, audits] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("branches").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("system_roles").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("permissions").select("id", { count: "exact", head: true }),
    supabase.from("approval_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("access_review_batches").select("id", { count: "exact", head: true }),
    supabase.from("audit_logs").select("id", { count: "exact", head: true }),
  ]);
  return {
    employees: employees.count ?? 0,
    branches: branches.count ?? 0,
    roles: roles.count ?? 0,
    permissions: permissions.count ?? 0,
    pendingApprovals: approvals.count ?? 0,
    accessReviews: reviews.count ?? 0,
    auditLogs: audits.count ?? 0,
  };
}

const sections = [
  {
    title: "User & Access Management",
    items: [
      { href: "/admin/system/user-management", label: "User Management", icon: Users, desc: "View, filter and manage all employee accounts" },
      { href: "/admin/system/users/invite", label: "Invite Staff", icon: Users, desc: "Send secure onboarding invitations" },
      { href: "/admin/system/roles", label: "Role Management", icon: ShieldCheck, desc: "Create, configure and assign system roles" },
      { href: "/admin/system/permissions", label: "Permissions", icon: KeyRound, desc: "Manage granular permission assignments" },
    ],
  },
  {
    title: "Organizational Structure",
    items: [
      { href: "/admin/system/branches", label: "Branch Management", icon: Building2, desc: "Create, configure and manage branches" },
      { href: "/admin/system/branch-access", label: "Branch Access", icon: KeyRound, desc: "Assign and audit branch access rules" },
      { href: "/admin/system/division-access", label: "Division Access", icon: Building2, desc: "Assign employees to divisions" },
    ],
  },
  {
    title: "CRM & Customer Care",
    items: [
      { href: "/admin/crm/customers", label: "Customers", icon: Users, desc: "Manage customer records and profiles" },
      { href: "/admin/crm/customer-360", label: "Customer 360", icon: Users, desc: "Unified customer view and history" },
      { href: "/admin/crm/cases", label: "Cases", icon: ClipboardList, desc: "Track and manage customer cases" },
      { href: "/admin/crm/complaints", label: "Complaints", icon: ClipboardList, desc: "Handle customer complaints" },
      { href: "/admin/crm/feedback", label: "Feedback", icon: FileCheck, desc: "Collect and review customer feedback" },
      { href: "/admin/crm/interactions", label: "Interactions", icon: Activity, desc: "Log customer interactions" },
      { href: "/admin/crm/surveys", label: "Surveys", icon: ClipboardList, desc: "Manage customer surveys" },
      { href: "/admin/crm/improvements", label: "Improvements", icon: FileCheck, desc: "Track improvement requests" },
    ],
  },
  {
    title: "Governance & Compliance",
    items: [
      { href: "/admin/system/approvals", label: "Approvals", icon: ClipboardList, desc: "Review and track pending requests" },
      { href: "/admin/system/access-reviews", label: "Access Reviews", icon: FileCheck, desc: "Conduct periodic access reviews" },
      { href: "/admin/system/audit-logs", label: "Audit Logs", icon: Activity, desc: "Full system activity audit trail" },
      { href: "/admin/system/security-settings", label: "Security Settings", icon: ShieldCheck, desc: "Configure security policies" },
    ],
  },
];

export default async function SuperAdminPage() {
  const [user, stats] = await Promise.all([getCurrentUserWithRBAC(), getStats()]);
  const firstName = user?.profile?.full_name?.split(" ")[0] ?? "Vidal";

  const kpis = [
    { label: "Employees", value: stats.employees, icon: Users, hint: "Registered accounts" },
    { label: "Active branches", value: stats.branches, icon: Building2, hint: "Operational locations" },
    { label: "System roles", value: stats.roles, icon: ShieldCheck, hint: "Active roles" },
    { label: "Permissions", value: stats.permissions, icon: KeyRound, hint: "Granular grants" },
    { label: "Pending approvals", value: stats.pendingApprovals, icon: ClipboardList, hint: "Awaiting decision" },
    { label: "Audit entries", value: stats.auditLogs, icon: Activity, hint: "Recorded actions" },
  ];

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Super Admin Control Centre</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {firstName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Full company-wide system oversight and administration.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/system/users/invite" className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Invite employee
          </Link>
          <Link href="/admin/system" className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium hover:bg-muted/50">
            System overview
          </Link>
        </div>
      </div>

      {!isSupabaseConfigured() && (
        <div className="rounded-lg border border-primary/30 bg-muted/50 p-4">
          <p className="text-sm font-semibold text-primary">Supabase is not connected yet</p>
          <p className="mt-1 text-sm text-foreground/80">Add <code className="rounded bg-background px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="rounded bg-background px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your environment.</p>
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

      <div className="grid gap-4 lg:grid-cols-3">
        {sections.map((section) => (
          <section key={section.title} className="rounded-lg border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold">{section.title}</h2>
            </div>
            <ul className="divide-y divide-border">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link href={item.href} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/40">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="truncate text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/50" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Quick access</h2>
          <p className="text-xs text-muted-foreground">Jump to frequently used areas</p>
        </div>
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
          {[
            { href: "/admin/system/user-management", label: "Users", icon: Users },
            { href: "/admin/system/roles", label: "Roles", icon: ShieldCheck },
            { href: "/admin/system/branches", label: "Branches", icon: Building2 },
            { href: "/admin/system/audit-logs", label: "Audit logs", icon: Activity },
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
