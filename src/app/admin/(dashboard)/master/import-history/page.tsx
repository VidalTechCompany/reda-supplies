import Link from "next/link";
import { listImportBatches } from "@/lib/master/data";

export const metadata = { title: "Import History" };

const STATUS_STYLES: Record<string, string> = {
  committed: "bg-primary/10 text-primary",
  staged: "bg-muted text-muted-foreground",
  dry_run: "bg-muted text-muted-foreground",
  failed: "bg-destructive/10 text-destructive",
};

export default async function ImportHistoryPage() {
  const batches = await listImportBatches();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Import History</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Every bulk import is staged and audited.</p>
        </div>
        <Link href="/admin/master/import" className="text-xs font-semibold text-primary hover:underline">New import →</Link>
      </div>

      <div className="admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>File</th><th>Type</th><th>Mode</th><th>Status</th>
                <th className="text-right">Total</th><th className="text-right">Inserted</th>
                <th className="text-right">Updated</th><th className="text-right">Skipped</th>
                <th className="text-right">Failed</th><th>Created</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((batch) => (
                <tr key={batch.id}>
                  <td className="max-w-[220px] truncate font-medium">{batch.filename}</td>
                  <td className="uppercase text-xs text-muted-foreground">{batch.file_type}</td>
                  <td>{batch.mode}</td>
                  <td><span className={`admin-status ${STATUS_STYLES[batch.status] ?? "bg-muted text-muted-foreground"}`}>{batch.status}</span></td>
                  <td className="text-right">{batch.total_rows}</td>
                  <td className="text-right">{batch.inserted_count}</td>
                  <td className="text-right">{batch.updated_count}</td>
                  <td className="text-right">{batch.skipped_count}</td>
                  <td className="text-right">{batch.failed_count}</td>
                  <td className="text-xs text-muted-foreground">{new Date(batch.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {batches.length === 0 && <p className="px-4 py-10 text-center text-[13px] text-muted-foreground">No imports yet.</p>}
      </div>
    </div>
  );
}