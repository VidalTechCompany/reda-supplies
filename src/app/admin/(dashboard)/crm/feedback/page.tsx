import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Feedback" };

export default async function FeedbackPage() {
  const supabase = await createServerSupabaseClient();
  const [{ data: feedback }, { data: profiles }] = await Promise.all([
    supabase
      .from("crm_feedback")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name"),
  ]);

  const nameById = new Map<string, string>(
    (profiles || []).map((profile) => [profile.id, profile.full_name || "—"])
  );
  const rows = feedback || [];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Feedback &amp; Suggestions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customer feedback, ratings and improvement suggestions.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No feedback.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((item) => (
            <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
              <p className="font-medium">{item.category}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {nameById.get(item.customer_id) || "—"}
                {item.rating ? ` · Rating: ${item.rating}/5` : ""}
              </p>
              {item.description ? <p className="mt-1 text-xs text-muted-foreground">{item.description}</p> : null}
              {item.suggestion ? <p className="mt-1 text-xs text-muted-foreground">Suggestion: {item.suggestion}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
