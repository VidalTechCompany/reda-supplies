import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Improvement Register" };

export default async function ImprovementRegisterPage() {
  const supabase = await createServerSupabaseClient();
  const [{ data: improvements }, { data: profiles }] = await Promise.all([
    supabase
      .from("crm_improvement_actions")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name"),
  ]);

  const nameById = new Map<string, string>(
    (profiles || []).map((profile) => [profile.id, profile.full_name || "—"])
  );
  const rows = improvements || [];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Improvement Register</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Improvement actions derived from feedback and complaints.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No improvement actions.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((item) => (
            <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-left sm:text-base">
                <p className="font-medium">{item.reference}</p>
                <span className="text-xs text-muted-foreground">
                  {item.approval_status} · {item.priority}
                </span>
              </div>
              <p className="mt-1 text-sm">{item.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.problem_statement}
                {item.responsible_department ? ` · ${item.responsible_department}` : ""}
                {item.assigned_employee_id ? ` · ${nameById.get(item.assigned_employee_id) || "—"}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
