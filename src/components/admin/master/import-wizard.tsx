"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import type { MasterLookups } from "@/lib/master/types";

interface RowError {
  row: number;
  itemNo: string;
  column: string;
  value: string;
  message: string;
  suggestion?: string;
}

interface PreviewRow {
  item_no: string;
  description: string;
  uom_id: string | null;
  units_per_pack: number | null;
  purchasing_cost: number | null;
  avg_cost: number | null;
  trade_price_code: string | null;
}

interface ParseResult {
  batchId: string;
  sheets: { name: string; rowCount: number }[];
  sheetName: string;
  headers: string[];
  mapping: Record<string, string>;
  stats: {
    total: number;
    valid: number;
    invalid: number;
    zeroUnitsPerPack: number;
    newUoms: number;
    newSuppliers: number;
    newSubgroups: number;
    newTaxCodes: number;
  };
  errors: RowError[];
  preview: PreviewRow[];
}

const BUSINESS_COLUMNS = [
  "ItemNo", "ItemDescription", "PackSize", "UOM", "UnitsPerPack", "PurchasingCost",
  "AVGCost", "TaxCode", "TradePrice", "SuppName", "Status", "SubGroup", "ItemType", "HSCode",
];

export function ImportWizard({ lookups }: { lookups: MasterLookups }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState("upsert");
  const [priceListId, setPriceListId] = useState("");
  const [result, setResult] = useState<ParseResult | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [sheetName, setSheetName] = useState("");
  const [parsing, setParsing] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [counts, setCounts] = useState<{ inserted: number; updated: number; skipped: number; failed: number } | null>(null);

  const uomCode = (id: string | null) => lookups.uoms.find((u) => u.id === id)?.code ?? "—";

  const runParse = async (targetFile: File, overrides?: { sheetName?: string; mapping?: Record<string, string> }) => {
    setParsing(true);
    setCounts(null);
    const form = new FormData();
    form.set("action", "parse");
    form.set("file", targetFile);
    if (overrides?.sheetName) form.set("sheetName", overrides.sheetName);
    if (overrides?.mapping) form.set("mapping", JSON.stringify(overrides.mapping));
    try {
      const response = await fetch("/api/admin/import", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Parse failed");
      setResult(data as ParseResult);
      setMapping(data.mapping);
      setSheetName(data.sheetName);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Parse failed");
    } finally {
      setParsing(false);
    }
  };

  const onFileChange = (selected: File | null) => {
    setFile(selected);
    setResult(null);
    if (selected) void runParse(selected);
  };

  const commit = async () => {
    if (!result) return;
    setCommitting(true);
    const form = new FormData();
    form.set("action", "commit");
    form.set("batchId", result.batchId);
    form.set("mode", mode);
    form.set("priceListId", priceListId);
    try {
      const response = await fetch("/api/admin/import", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Commit failed");
      setCounts(data.counts);
      toast.success("Import committed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Commit failed");
    } finally {
      setCommitting(false);
    }
  };

  const downloadErrors = () => {
    if (!result || result.errors.length === 0) return;
    const header = ["Row", "ItemNo", "Column", "Value", "Error", "Suggestion"];
    const lines = result.errors.map((e) => [e.row, e.itemNo, e.column, e.value, e.message, e.suggestion ?? ""]);
    const csv = [header, ...lines]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "import-errors.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bulk Import</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Import the Item Master from Excel or CSV with validation and preview.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="h-9 gap-1">
            <a href="/api/admin/import/template"><Download className="h-4 w-4" aria-hidden /> Template</a>
          </Button>
          <Button asChild variant="ghost" className="h-9">
            <Link href="/admin/master/import-history">Import history</Link>
          </Button>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-panel-header"><h2 className="admin-panel-title">1. Upload file</h2></div>
        <div className="admin-panel-body space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Import mode</Label>
              <select value={mode} onChange={(e) => setMode(e.target.value)} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                <option value="upsert">Insert and update</option>
                <option value="create">Create only</option>
                <option value="update">Update only</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Price list (optional)</Label>
              <select value={priceListId} onChange={(e) => setPriceListId(e.target.value)} className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm">
                <option value="">Do not write prices</option>
                {lookups.priceLists.map((p) => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}
              </select>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/40 px-4 py-8 text-center">
            <FileSpreadsheet className="h-8 w-8 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium">Upload .xlsx, .xls or .csv</p>
            <p className="text-xs text-muted-foreground">Maximum 10MB. Export-only columns (Unnamed: 0, VIEW) are ignored.</p>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            />
            <Button variant="outline" className="mt-1 h-9 gap-1" onClick={() => fileRef.current?.click()} disabled={parsing}>
              {parsing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />}
              {parsing ? "Parsing…" : "Choose file"}
            </Button>
            {file && <p className="text-xs text-muted-foreground">{file.name}</p>}
          </div>
        </div>
      </div>

      {result && (
        <>
          <div className="admin-panel">
            <div className="admin-panel-header"><h2 className="admin-panel-title">2. Review &amp; map columns</h2></div>
            <div className="admin-panel-body space-y-3">
              {result.sheets.length > 1 && (
                <div className="space-y-1.5">
                  <Label>Worksheet</Label>
                  <select
                    value={sheetName}
                    onChange={(e) => file && runParse(file, { sheetName: e.target.value, mapping })}
                    className="flex h-10 w-full rounded border border-input bg-background px-3 text-sm"
                  >
                    {result.sheets.map((s) => <option key={s.name} value={s.name}>{s.name} ({s.rowCount} rows)</option>)}
                  </select>
                </div>
              )}
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {BUSINESS_COLUMNS.map((col) => (
                  <div key={col} className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{col}</Label>
                    <select
                      value={mapping[col] ?? ""}
                      onChange={(e) => setMapping((m) => ({ ...m, [col]: e.target.value }))}
                      className="h-9 w-full rounded border border-input bg-background px-2 text-xs"
                    >
                      <option value="">Not mapped</option>
                      {result.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <Button variant="outline" className="h-9" disabled={parsing || !file} onClick={() => file && runParse(file, { sheetName, mapping })}>
                  {parsing ? "Validating…" : "Re-validate with mapping"}
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <Stat label="Total rows" value={result.stats.total} />
            <Stat label="Valid" value={result.stats.valid} tone="primary" />
            <Stat label="Invalid" value={result.stats.invalid} tone={result.stats.invalid > 0 ? "destructive" : undefined} />
            <Stat label="Zero units/pack" value={result.stats.zeroUnitsPerPack} tone="warning" />
          </div>

          {(result.stats.newUoms > 0 || result.stats.newSuppliers > 0 || result.stats.newSubgroups > 0 || result.stats.newTaxCodes > 0) && (
            <div className="admin-panel border-primary/30 bg-muted p-3.5 text-[13px]">
              New master records will be created: {result.stats.newUoms} UOM(s), {result.stats.newSuppliers} supplier(s),{" "}
              {result.stats.newSubgroups} subgroup(s), {result.stats.newTaxCodes} tax code(s).
            </div>
          )}

          {result.errors.length > 0 && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <h2 className="admin-panel-title flex items-center gap-1 text-destructive"><AlertTriangle className="h-4 w-4" aria-hidden /> {result.errors.length} validation error(s)</h2>
                <Button variant="outline" size="sm" className="h-8 gap-1" onClick={downloadErrors}><Download className="h-3.5 w-3.5" aria-hidden /> Download</Button>
              </div>
              <div className="max-h-72 overflow-auto">
                <table className="admin-table">
                  <thead><tr><th>Row</th><th>ItemNo</th><th>Column</th><th>Value</th><th>Error</th></tr></thead>
                  <tbody>
                    {result.errors.slice(0, 100).map((e, i) => (
                      <tr key={i}>
                        <td>{e.row || "—"}</td>
                        <td className="font-mono text-xs">{e.itemNo || "—"}</td>
                        <td>{e.column}</td>
                        <td className="max-w-[160px] truncate">{e.value || "—"}</td>
                        <td>{e.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="admin-panel">
            <div className="admin-panel-header">
              <h2 className="admin-panel-title">Preview (first {result.preview.length} valid rows)</h2>
              <Button className="h-8 gap-1" disabled={committing || result.stats.valid === 0} onClick={commit}>
                {committing ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
                {committing ? "Importing…" : "Commit import"}
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead><tr><th>ItemNo</th><th>Description</th><th>UOM</th><th>Units/pkg</th><th>Purchasing</th><th>Avg cost</th><th>Trade code</th></tr></thead>
                <tbody>
                  {result.preview.map((row, i) => (
                    <tr key={i}>
                      <td className="font-mono text-xs font-semibold">{row.item_no}</td>
                      <td className="max-w-[260px] truncate">{row.description}</td>
                      <td>{uomCode(row.uom_id)}</td>
                      <td>{row.units_per_pack ?? "—"}</td>
                      <td>{row.purchasing_cost ?? "—"}</td>
                      <td>{row.avg_cost ?? "—"}</td>
                      <td>{row.trade_price_code ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {counts && (
            <div className="admin-panel border-primary/30 bg-primary/5 p-4">
              <p className="flex items-center gap-1 text-sm font-semibold text-primary"><CheckCircle2 className="h-4 w-4" aria-hidden /> Import complete</p>
              <p className="mt-1 text-[13px]">
                Inserted {counts.inserted} · Updated {counts.updated} · Skipped {counts.skipped} · Failed {counts.failed}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "primary" | "destructive" | "warning" }) {
  const toneClass = tone === "primary" ? "text-primary" : tone === "destructive" ? "text-destructive" : tone === "warning" ? "text-warning" : "";
  return (
    <div className="admin-panel p-4">
      <p className={`text-xl font-bold leading-none tracking-tight ${toneClass}`}>{value}</p>
      <p className="mt-1.5 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}