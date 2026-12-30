import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Service Cases" };

type SearchParams = Promise<{ q?: string; status?: string; priority?: string }>;

const STATUSES = ["NEW", "TRIAGED", "ASSIGNED", "IN_PROGRESS", "AWAITING_CUSTOMER", "ESCALATED", "RESOLVED", "CLOSED"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default async function CasesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status || undefined;
  const priority = params.priority || undefined;

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("crm_cases")
    .select("*")
    .order("created_at", { ascending: false });
  if (q) query = query.ilike("reference", `%${q}%`);
  if (status) query = query.eq("status", status);
  if (priority) query = query.eq("priority", priority);
  const [{ data: cases }, { data: profiles }] = await Promise.all([query, supabase.from("profiles").select("id, full_name")]);

  const nameById = new Map<string, string>(
    (profiles || []).map((profile) => [profile.id, profile.full_name || "—"])
  );
  const rows = cases || [];
  const hasFilter = Boolean(q || status || priority);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Service Cases</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          General enquiries, product enquiries, deliveries and after-sales support.
        </p>
      </div>
      <form action="/admin/crm/cases" method="get" className="flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-4 w-full">
        <input
          name="q"
          defaultValue={q || ""}
          placeholder="Search reference"
          className="w-full sm:w-auto rounded-md border border-border bg-card px-3 py-2 text-sm"
        />
        <select name="status" defaultValue={status || ""} className="w-full sm:w-auto rounded-md border border-border bg-card px-3 py-2 text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <select name="priority" defaultValue={priority || ""} className="w-full sm:w-auto rounded-md border border-border bg-card px-3 py-2 text-sm">
          <option value="">All priorities</option>
          {PRIORITIES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <button type="submit" className="w-full sm:w-auto rounded-md border border-border bg-card px-3 py-2 text-sm">
          Filter
        </button>
        {hasFilter ? (
          <Link href="/admin/crm/cases" className="w-full sm:w-auto rounded-md border border-border bg-card px-3 py-2 text-sm">
            Clear
          </Link>
        ) : null}
      </form>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No service cases.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((item) => (
            <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-left sm:text-base">
                <p className="font-medium">{item.reference}</p>
                <span className="text-xs text-muted-foreground">
                  {item.case_type} · {item.status} · Priority: {item.priority}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {nameById.get(item.customer_id) || "—"} · Created {new Date(item.created_at).toLocaleDateString()}
              </p>
              {item.customer_id ? (
                <Link
                  href={`/admin/crm/customer-360?customerId=${item.customer_id}`}
                  className="mt-2 inline-block text-xs font-medium text-primary underline underline-offset-2"
                >
                  View 360
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
