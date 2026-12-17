import * as XLSX from "xlsx";
import Papa from "papaparse";

export interface ParsedSheet {
  name: string;
  headers: string[];
  rows: Record<string, string>[];
}

export type FileType = "xlsx" | "xls" | "csv";

export function detectFileType(filename: string, mime?: string): FileType {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".csv")) return "csv";
  if (lower.endsWith(".xls")) return "xls";
  if (lower.endsWith(".xlsx")) return "xlsx";
  if (mime?.includes("csv")) return "csv";
  if (mime?.includes("sheet")) return "xlsx";
  throw new Error("Unsupported file type. Upload .xlsx, .xls or .csv.");
}

/** Columns that are export artefacts and must never be imported. */
const IGNORE_HEADERS = new Set(["", "unnamed: 0", "view", "actions"]);

function normaliseHeader(header: string): string {
  return header.trim().replace(/^\ufeff/, "");
}

export function parseWorkbook(buffer: Buffer, fileType: FileType): ParsedSheet[] {
  if (fileType === "csv") {
    const text = buffer.toString("utf-8");
    const result = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => normaliseHeader(h),
    });
    const headers = (result.meta.fields ?? []).filter((h) => !IGNORE_HEADERS.has(h.toLowerCase()));
    const rows = result.data
      .map((row) => {
        const clean: Record<string, string> = {};
        for (const [key, value] of Object.entries(row)) {
          if (IGNORE_HEADERS.has(key.toLowerCase())) continue;
          clean[key] = value == null ? "" : String(value);
        }
        return clean;
      })
      .filter((row) => Object.values(row).some((v) => v !== ""));
    return [{ name: "Sheet1", headers, rows }];
  }

  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheets: ParsedSheet[] = [];
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "", raw: false });
    const headers: string[] = [];
    const rows: Record<string, string>[] = [];
    for (const row of raw) {
      const clean: Record<string, string> = {};
      for (const [key, value] of Object.entries(row)) {
        const header = normaliseHeader(key);
        if (IGNORE_HEADERS.has(header.toLowerCase())) continue;
        if (!headers.includes(header)) headers.push(header);
        clean[header] = value == null ? "" : String(value).trim();
      }
      if (Object.values(clean).some((v) => v !== "")) rows.push(clean);
    }
    if (rows.length > 0) sheets.push({ name: sheetName, headers, rows });
  }
  return sheets;
}

/** The 14 business columns of the Reda Item Master, in canonical order. */
export const BUSINESS_COLUMNS = [
  "ItemNo",
  "ItemDescription",
  "PackSize",
  "UOM",
  "UnitsPerPack",
  "PurchasingCost",
  "AVGCost",
  "TaxCode",
  "TradePrice",
  "SuppName",
  "Status",
  "SubGroup",
  "ItemType",
  "HSCode",
] as const;

export type BusinessColumn = (typeof BUSINESS_COLUMNS)[number];

/** Guess a mapping from target field -> source header using normalised names. */
export function autoMap(headers: string[]): Record<string, string> {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const byNorm = new Map(headers.map((h) => [norm(h), h]));
  const mapping: Record<string, string> = {};
  for (const col of BUSINESS_COLUMNS) {
    const match = byNorm.get(norm(col));
    if (match) mapping[col] = match;
  }
  return mapping;
}