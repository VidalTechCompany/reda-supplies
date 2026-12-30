import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Surveys" };

export default async function SurveysPage() {
  const supabase = await createServerSupabaseClient();
  const [{ data: surveys }, { data: responses }] = await Promise.all([
    supabase
      .from("crm_surveys")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("crm_survey_responses").select("survey_id"),
  ]);

  const responseCounts = new Map<string, number>();
  for (const response of responses || []) {
    responseCounts.set(response.survey_id, (responseCounts.get(response.survey_id) || 0) + 1);
  }
  const rows = surveys || [];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Surveys</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customer satisfaction surveys and their responses.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No surveys.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((item) => (
            <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-left sm:text-base">
                <p className="font-medium">{item.title}</p>
                <span className="text-xs text-muted-foreground">
                  {item.is_active ? "Active" : "Inactive"} · {responseCounts.get(item.id) || 0} responses
                </span>
              </div>
              {item.description ? <p className="mt-1 text-xs text-muted-foreground">{item.description}</p> : null}
              <p className="mt-1 text-xs text-muted-foreground">
                Created {new Date(item.created_at).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
