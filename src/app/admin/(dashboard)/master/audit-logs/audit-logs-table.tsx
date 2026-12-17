"use client";

import { DataTable } from "@/components/admin/master/data-table";
import { useMemo } from "react";
import type { LegacyColumnDef } from "@tanstack/react-table/legacy";

type AuditLogRow = {
  id: string;
  actor: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  details: unknown;
  created_at: string;
};

export function AuditLogsTable({ logs }: { logs: AuditLogRow[] }) {
  const columns = useMemo<LegacyColumnDef<AuditLogRow, unknown>[]>(() => [
    {
      id: "created_at",
      accessorKey: "created_at",
      header: "When",
      cell: (info) => {
        const date = new Date(info.getValue<string>());
        return date.toLocaleString();
      },
    },
    {
      id: "actor",
      accessorKey: "actor",
      header: "Actor",
      cell: (info) => info.getValue<string>() ?? "—",
    },
    {
      id: "action",
      accessorKey: "action",
      header: "Action",
      cell: (info) => <span className="font-mono text-xs">{info.getValue<string>()}</span>,
    },
    {
      id: "entity",
      accessorKey: "entity",
      header: "Entity",
      cell: (info) => info.getValue<string>() ?? "—",
    },
    {
      id: "entity_id",
      accessorKey: "entity_id",
      header: "Entity ID",
      cell: (info) => {
        const val = info.getValue<string>();
        return <span className="max-w-[140px] truncate font-mono text-[11px] text-muted-foreground">{val ?? "—"}</span>;
      },
    },
    {
      id: "details",
      accessorKey: "details",
      header: "Details",
      cell: (info) => {
        const details = info.getValue<unknown>();
        return <span className="max-w-[260px] truncate text-xs text-muted-foreground">{JSON.stringify(details)}</span>;
      },
    },
  ], []);

  return (
    <DataTable
      data={logs}
      columns={columns}
      searchPlaceholder="Search logs…"
      pageSize={25}
      emptyMessage="No audit entries yet."
    />
  );
}
