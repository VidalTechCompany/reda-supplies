import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export default async function Customer360Page({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  const { customerId } = await searchParams;
  if (!customerId) notFound();

  const supabase = await createServerSupabaseClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", customerId)
    .single();

  if (profileError || !profile) notFound();

  const [interactionsRes, ordersRes, casesRes, feedbackRes] = await Promise.all([
    supabase
      .from("crm_interactions")
      .select("*")
      .eq("customer_id", customerId)
      .order("occurred_at", { ascending: false }),
    supabase
      .from("orders")
      .select("*")
      .eq("customer_id", customerId)
      .order("ordered_at", { ascending: false }),
    supabase
      .from("crm_cases")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false }),
    supabase
      .from("crm_feedback")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false }),
  ]);

  const interactions = interactionsRes.data || [];
  const orders = ordersRes.data || [];
  const cases = casesRes.data || [];
  const feedback = feedbackRes.data || [];

  // Quotations are linked to the customer through crm_interactions.quotation_id.
  const quotationIds = Array.from(
    new Set(interactions.map((i: Row) => i.quotation_id).filter(Boolean))
  );
  let quotations: Row[] = [];
  if (quotationIds.length > 0) {
    const qRes = await supabase
      .from("quote_requests")
      .select("*")
      .in("id", quotationIds);
    quotations = qRes.data || [];
  }

  // Invoices are linked through orders and quotations.
  const invoices: Row[] = [];
  if (orders.length > 0) {
    const orderIds = orders.map((o: Row) => o.id);
    const invRes = await supabase
      .from("invoices")
      .select("*")
      .in("order_id", orderIds);
    invoices.push(...(invRes.data || []));
  }
  if (quotations.length > 0) {
    const quoteIds = quotations.map((q: Row) => q.id);
    const invRes = await supabase
      .from("invoices")
      .select("*")
      .in("quote_request_id", quoteIds);
    invoices.push(...(invRes.data || []));
  }
  const seenInvoiceIds = new Set<string>();
  const uniqueInvoices = invoices.filter((inv: Row) => {
    if (seenInvoiceIds.has(inv.id)) return false;
    seenInvoiceIds.add(inv.id);
    return true;
  });

  // Split cases into service cases and complaints.
  const complaints = cases.filter((c: Row) => c.case_type === "COMPLAINT");
  const serviceCases = cases.filter((c: Row) => c.case_type !== "COMPLAINT");

  // Primary branch and division references for the customer.
  let branchName: string | null = null;
  if (profile.primary_branch_id) {
    const { data: bRes } = await supabase
      .from("branches")
      .select("branch_name")
      .eq("id", profile.primary_branch_id)
      .single();
    branchName = bRes?.branch_name ?? null;
  }
  const divisionCodes = Array.from(
    new Set(
      [...interactions, ...orders, ...cases]
        .map((r: Row) => r.division_id)
        .filter(Boolean)
    )
  );
  let divisionNames: Record<string, string> = {};
  if (divisionCodes.length > 0) {
    const dRes = await supabase
      .from("divisions")
      .select("code, name")
      .in("code", divisionCodes);
    divisionNames = Object.fromEntries((dRes.data || []).map((d: Row) => [d.code, d.name]));
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{profile.full_name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {profile.email} · {profile.phone} · Registered {new Date(profile.created_at).toLocaleDateString()}
        </p>
      </div>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Profile</h2>
        <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Employee No.</dt>
            <dd>{profile.employee_number || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Department</dt>
            <dd>{profile.department || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Position</dt>
            <dd>{profile.position || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Status</dt>
            <dd>{profile.account_status}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Primary Branch</dt>
            <dd>{branchName || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Divisions</dt>
            <dd>{Object.values(divisionNames).join(", ") || "—"}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Activity History</h2>
        {interactions.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No interactions recorded.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {interactions.map((item) => (
              <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">{item.subject}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.channel} · {item.direction} · {new Date(item.occurred_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Quotations</h2>
        {quotations.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No quotations.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {quotations.map((item) => (
              <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">{item.reference}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Status: {item.status} · {new Date(item.created_at).toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Orders</h2>
        {orders.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No orders.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {orders.map((item) => (
              <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">Order {new Date(item.ordered_at).toLocaleDateString()}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Status: {item.status} · Total: {item.total} · {item.notes || "—"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Invoices</h2>
        {uniqueInvoices.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No invoices.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {uniqueInvoices.map((item) => (
              <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">{item.invoice_number}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Status: {item.status} · Total: {item.total}
                  {item.due_at ? ` · Due: ${new Date(item.due_at).toLocaleDateString()}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Service Cases</h2>
        {serviceCases.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No service cases.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {serviceCases.map((item) => (
              <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">{item.reference}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.case_type} · {item.status} · Priority: {item.priority}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Complaints</h2>
        {complaints.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No complaints.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {complaints.map((item) => (
              <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">{item.reference}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.case_type} · {item.status} · Priority: {item.priority}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Feedback &amp; Suggestions</h2>
        {feedback.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No feedback.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {feedback.map((item) => (
              <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">{item.category}</p>
                {item.rating ? <p className="text-xs text-muted-foreground">Rating: {item.rating}/5</p> : null}
                {item.description ? <p className="mt-1 text-xs text-muted-foreground">{item.description}</p> : null}
                {item.suggestion ? <p className="mt-1 text-xs text-muted-foreground">Suggestion: {item.suggestion}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
