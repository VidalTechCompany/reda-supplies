import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Interactions" };

export default async function InteractionsPage() {
  const supabase = await createServerSupabaseClient();
  const [{ data: interactions }, { data: profiles }] = await Promise.all([
    supabase
      .from("crm_interactions")
      .select("*")
      .order("occurred_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name"),
  ]);

  const nameById = new Map<string, string>(
    (profiles || []).map((profile) => [profile.id, profile.full_name || "—"])
  );
  const rows = interactions || [];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Interactions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Communication history across channels and directions.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No interactions recorded.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((item) => (
            <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-left sm:text-base">
                <p className="font-medium">{item.subject}</p>
                <span className="text-xs text-muted-foreground">
                  {item.channel} · {item.direction}
                </span>
              </div>
              {item.summary ? <p className="mt-1 text-xs text-muted-foreground">{item.summary}</p> : null}
              <p className="mt-1 text-xs text-muted-foreground">
                {nameById.get(item.customer_id) || "—"} · {new Date(item.occurred_at).toLocaleString()}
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
