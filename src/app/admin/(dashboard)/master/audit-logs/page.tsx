import { listAuditLogs } from "@/lib/master/data";
import { AuditLogsTable } from "./audit-logs-table";

export const metadata = { title: "Audit Logs" };

type AuditLogRow = {
  id: string;
  actor: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  details: unknown;
  created_at: string;
};

export default async function AuditLogsPage() {
  const logs = await listAuditLogs();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
        <p className="mt-0.5 text-[13px] text-muted-foreground">Master-data changes and imports are recorded here.</p>
      </div>

      <div className="admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <AuditLogsTable logs={logs as AuditLogRow[]} />
        </div>
      </div>
    </div>
  );
}
