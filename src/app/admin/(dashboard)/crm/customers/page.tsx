import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Customer Directory" };

export default async function CustomerDirectoryPage() {
  const supabase = await createServerSupabaseClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, employee_number, department, position, account_status")
    .order("full_name", { ascending: true });
  const rows = profiles || [];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customer Directory</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          All registered customer profiles. Open a profile for the full customer 360 view.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No customers.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((profile) => (
            <li key={profile.id} className="rounded-md border border-border bg-card p-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-left sm:text-base">
                <p className="font-medium">{profile.full_name || "—"}</p>
                <span className="text-xs text-muted-foreground">{profile.account_status}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {profile.email} · {profile.phone}
              </p>
              <Link
                href={`/admin/crm/customer-360?customerId=${profile.id}`}
                className="mt-2 inline-block text-xs font-medium text-primary underline underline-offset-2"
              >
                View 360
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
