import type { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ImportMode } from "@/lib/master/types";

type Supabase = Awaited<ReturnType<typeof createServerSupabaseClient>>;

export interface RowError {
  row: number;
  itemNo: string;
  column: string;
  value: string;
  message: string;
  suggestion?: string;
}

export interface ResolvedRow {
  item_no: string;
  description: string;
  pack_size: number | null;
  uom_id: string | null;
  units_per_pack: number | null;
  purchasing_cost: number | null;
  avg_cost: number | null;
  tax_code_id: string | null;
  trade_price_code: string | null;
  supplier_id: string | null;
  legacy_status: string | null;
  subgroup_id: string | null;
  item_type: string;
  hs_code: string | null;
  division_id: string | null;
  status: string;
}

export interface ValidationResult {
  resolved: ResolvedRow[];
  errors: RowError[];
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
}

function parseNumeric(value: string): { value: number | null; error?: string } {
  const trimmed = value.trim();
  if (trimmed === "") return { value: null };
  const normalised = trimmed.replace(/,/g, "");
  const num = Number(normalised);
  if (Number.isNaN(num)) return { value: null, error: `"${value}" is not a valid number` };
  return { value: num };
}

async function ensureLookup(
  supabase: Supabase,
  table: "uoms" | "suppliers" | "item_subgroups" | "tax_codes",
  keyColumn: string,
  keyValue: string,
  cache: Map<string, string>,
  extra: Record<string, unknown> = {},
): Promise<string | null> {
  if (!keyValue) return null;
  const cached = cache.get(keyValue);
  if (cached) return cached;

  const { data: existingData } = await supabase.from(table).select(`id, ${keyColumn}`).eq(keyColumn, keyValue).maybeSingle();
  const existing = existingData as { id?: string } | null;
  if (existing?.id) {
    cache.set(keyValue, existing.id);
    return existing.id;
  }

  const insert: Record<string, unknown> = { [keyColumn]: keyValue, ...extra };
  const { data: created, error } = await supabase.from(table).insert(insert).select("id").single();
  if (error || !created) {
    cache.set(keyValue, "");
    return null;
  }
  cache.set(keyValue, created.id as string);
  return created.id as string;
}

export async function validateAndResolve(
  supabase: Supabase,
  rows: Record<string, string>[],
  mapping: Record<string, string>,
  _mode: ImportMode,
): Promise<ValidationResult> {
  void _mode;
  const errors: RowError[] = [];
  const resolved: ResolvedRow[] = [];
  const seen = new Set<string>();
  let zeroUnitsPerPack = 0;

  const uomCache = new Map<string, string>();
  const supplierCache = new Map<string, string>();
  const subgroupCache = new Map<string, string>();
  const taxCodeCache = new Map<string, string>();
  const beforeUoms = (await supabase.from("uoms").select("id", { count: "exact", head: true })).count ?? 0;
  const beforeSuppliers = (await supabase.from("suppliers").select("id", { count: "exact", head: true })).count ?? 0;
  const beforeSubgroups = (await supabase.from("item_subgroups").select("id", { count: "exact", head: true })).count ?? 0;
  const beforeTax = (await supabase.from("tax_codes").select("id", { count: "exact", head: true })).count ?? 0;

  const get = (row: Record<string, string>, col: string): string => {
    const header = mapping[col];
    return header ? (row[header] ?? "").trim() : "";
  };

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // +1 for header, +1 for 1-based
    const itemNo = get(row, "ItemNo");
    const description = get(row, "ItemDescription");
    const rowErrors: RowError[] = [];
    const push = (column: string, value: string, message: string, suggestion?: string) =>
      rowErrors.push({ row: rowNumber, itemNo, column, value, message, suggestion });

    if (!itemNo) push("ItemNo", "", "ItemNo is required");
    if (!description) push("ItemDescription", "", "ItemDescription is required");

    if (itemNo) {
      if (seen.has(itemNo)) push("ItemNo", itemNo, "Duplicate ItemNo within the file");
      else seen.add(itemNo);
    }

    const packSize = parseNumeric(get(row, "PackSize"));
    if (packSize.error) push("PackSize", get(row, "PackSize"), packSize.error);

    const unitsPerPack = parseNumeric(get(row, "UnitsPerPack"));
    if (unitsPerPack.error) push("UnitsPerPack", get(row, "UnitsPerPack"), unitsPerPack.error);
    if (unitsPerPack.value === 0) zeroUnitsPerPack += 1;

    const purchasingCost = parseNumeric(get(row, "PurchasingCost"));
    if (purchasingCost.error) push("PurchasingCost", get(row, "PurchasingCost"), purchasingCost.error);

    const avgCost = parseNumeric(get(row, "AVGCost"));
    if (avgCost.error) push("AVGCost", get(row, "AVGCost"), avgCost.error);

    const itemTypeRaw = get(row, "ItemType") || "StockItem";
    if (itemTypeRaw !== "StockItem" && itemTypeRaw !== "Service") {
      push("ItemType", itemTypeRaw, `Unsupported ItemType "${itemTypeRaw}"`, "Use StockItem or Service");
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      return;
    }

    resolved.push({
      item_no: itemNo,
      description,
      pack_size: packSize.value,
      uom_id: null,
      units_per_pack: unitsPerPack.value,
      purchasing_cost: purchasingCost.value,
      avg_cost: avgCost.value,
      tax_code_id: null,
      trade_price_code: get(row, "TradePrice") || null,
      supplier_id: null,
      legacy_status: get(row, "Status") || null,
      subgroup_id: null,
      item_type: itemTypeRaw,
      hs_code: get(row, "HSCode") || null,
      division_id: null,
      status: "unpublished",
    });
  });

  // Resolve lookups only for rows that passed structural validation.
  for (const item of resolved) {
    const source = rows[resolved.indexOf(item)];
    const uomCode = get(source, "UOM");
    if (uomCode) {
      const id = await ensureLookup(supabase, "uoms", "code", uomCode, uomCache, { name: uomCode });
      if (!id) {
        errors.push({ row: 0, itemNo: item.item_no, column: "UOM", value: uomCode, message: `Could not create UOM "${uomCode}"` });
      }
      item.uom_id = id;
    }
    const supplierName = get(source, "SuppName");
    if (supplierName) {
      item.supplier_id = await ensureLookup(supabase, "suppliers", "name", supplierName, supplierCache);
    }
    const subgroupName = get(source, "SubGroup");
    if (subgroupName) {
      item.subgroup_id = await ensureLookup(supabase, "item_subgroups", "name", subgroupName, subgroupCache);
    }
    const taxCode = get(source, "TaxCode");
    if (taxCode) {
      item.tax_code_id = await ensureLookup(supabase, "tax_codes", "code", taxCode, taxCodeCache);
    }
  }

  const afterUoms = (await supabase.from("uoms").select("id", { count: "exact", head: true })).count ?? 0;
  const afterSuppliers = (await supabase.from("suppliers").select("id", { count: "exact", head: true })).count ?? 0;
  const afterSubgroups = (await supabase.from("item_subgroups").select("id", { count: "exact", head: true })).count ?? 0;
  const afterTax = (await supabase.from("tax_codes").select("id", { count: "exact", head: true })).count ?? 0;

  return {
    resolved,
    errors,
    stats: {
      total: rows.length,
      valid: resolved.length,
      invalid: rows.length - resolved.length,
      zeroUnitsPerPack,
      newUoms: afterUoms - beforeUoms,
      newSuppliers: afterSuppliers - beforeSuppliers,
      newSubgroups: afterSubgroups - beforeSubgroups,
      newTaxCodes: afterTax - beforeTax,
    },
  };
}