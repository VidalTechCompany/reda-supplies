import { getActivityLogs } from "@/lib/admin/data";

export const metadata = { title: "Activity logs" };

export default async function AdminLogsPage() {
  const logs = await getActivityLogs();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Activity logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">Recent administrative actions.</p>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
          No activity recorded yet.
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border/70 bg-card">
          {logs.map((log) => (
            <li key={log.id} className="flex items-start gap-3 p-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-reda-growth" />
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold">{log.action}</span>
                  {log.entity && <span className="text-muted-foreground"> · {log.entity}</span>}
                </p>
                <p className="truncate text-xs text-muted-foreground">{log.actor || "system"}</p>
              </div>
              <p className="shrink-0 text-[11px] text-muted-foreground">
                {new Date(log.created_at).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}