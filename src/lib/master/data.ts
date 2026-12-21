import { unstable_cache } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";
import type {
  AuditLog,
  Division,
  ImportBatch,
  Item,
  ItemStatus,
  ItemType,
  ItemUom,
  ItemUomPrice,
  MasterLookups,
  PriceList,
  PriceStatus,
  Subgroup,
  Supplier,
  TaxCode,
  Uom,
} from "@/lib/master/types";

type Supabase = Awaited<ReturnType<typeof createServerSupabaseClient>>;

const MASTER_TAG = "master";
const LOOKUP_REVALIDATE = 3600;
const ITEM_REVALIDATE = 120;

async function safeQuery<T>(run: (supabase: Supabase) => Promise<T>, fallback: T): Promise<T> {
  if (!isSupabaseConfigured()) return fallback;
  try {
    const supabase = await createServerSupabaseClient();
    return await run(supabase);
  } catch {
    return fallback;
  }
}

export async function logAudit(
  action: string,
  entity: string,
  entityId?: string | null,
  details: unknown = {},
  actor?: string | null,
) {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = await createServerSupabaseClient();
    await supabase.from("audit_logs").insert({
      action,
      entity,
      entity_id: entityId ?? null,
      details: details as object,
      actor: actor ?? null,
    });
  } catch {
    // auditing must never break the operation
  }
}

/* ----------------------------- lookups ----------------------------- */

const getLookupsCached = unstable_cache(
  async (): Promise<MasterLookups> => {
    return safeQuery(
      async (supabase) => {
        const [divisions, suppliers, subgroups, uoms, taxCodes, priceLists] = await Promise.all([
          supabase.from("divisions").select("*").order("sort_order"),
          supabase.from("suppliers").select("*").order("name"),
          supabase.from("item_subgroups").select("*").order("name"),
          supabase.from("uoms").select("*").order("code"),
          supabase.from("tax_codes").select("*").order("code"),
          supabase.from("price_lists").select("*").order("code"),
        ]);
        return {
          divisions: (divisions.data ?? []) as Division[],
          suppliers: (suppliers.data ?? []) as Supplier[],
          subgroups: (subgroups.data ?? []) as Subgroup[],
          uoms: (uoms.data ?? []) as Uom[],
          taxCodes: (taxCodes.data ?? []) as TaxCode[],
          priceLists: (priceLists.data ?? []) as PriceList[],
        };
      },
      { divisions: [], suppliers: [], subgroups: [], uoms: [], taxCodes: [], priceLists: [] },
    );
  },
  ["lookups"],
  { revalidate: LOOKUP_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getLookups(): Promise<MasterLookups> {
  return getLookupsCached();
}

const getDivisionsCached = unstable_cache(
  async (): Promise<Division[]> => {
    return safeQuery<Division[]>(async (s) => (await s.from("divisions").select("*").order("sort_order")).data as Division[] ?? [], []);
  },
  ["divisions"],
  { revalidate: LOOKUP_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getDivisions() {
  return getDivisionsCached();
}

const getSuppliersCached = unstable_cache(
  async (): Promise<Supplier[]> => {
    return safeQuery<Supplier[]>(async (s) => (await s.from("suppliers").select("*").order("name")).data as Supplier[] ?? [], []);
  },
  ["suppliers"],
  { revalidate: LOOKUP_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getSuppliers() {
  return getSuppliersCached();
}

const getSubgroupsCached = unstable_cache(
  async (): Promise<Subgroup[]> => {
    return safeQuery<Subgroup[]>(async (s) => (await s.from("item_subgroups").select("*").order("name")).data as Subgroup[] ?? [], []);
  },
  ["subgroups"],
  { revalidate: LOOKUP_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getSubgroups() {
  return getSubgroupsCached();
}

const getUomsCached = unstable_cache(
  async (): Promise<Uom[]> => {
    return safeQuery<Uom[]>(async (s) => (await s.from("uoms").select("*").order("code")).data as Uom[] ?? [], []);
  },
  ["uoms"],
  { revalidate: LOOKUP_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getUoms() {
  return getUomsCached();
}

const getTaxCodesCached = unstable_cache(
  async (): Promise<TaxCode[]> => {
    return safeQuery<TaxCode[]>(async (s) => (await s.from("tax_codes").select("*").order("code")).data as TaxCode[] ?? [], []);
  },
  ["tax-codes"],
  { revalidate: LOOKUP_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getTaxCodes() {
  return getTaxCodesCached();
}

const getPriceListsCached = unstable_cache(
  async (): Promise<PriceList[]> => {
    return safeQuery<PriceList[]>(async (s) => (await s.from("price_lists").select("*").order("code")).data as PriceList[] ?? [], []);
  },
  ["price-lists"],
  { revalidate: LOOKUP_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getPriceLists() {
  return getPriceListsCached();
}

/* ------------------------------ items ------------------------------ */

export interface ItemFilters {
  search?: string;
  status?: string;
  division?: string;
  itemType?: string;
  supplier?: string;
}

const listItemsCached = unstable_cache(
  async (filters: ItemFilters = {}): Promise<Item[]> => {
    return safeQuery<Item[]>(async (supabase) => {
      let query = supabase
        .from("items")
        .select(
          "id, item_no, description, pack_size, uom_id, units_per_pack, purchasing_cost, avg_cost, tax_code_id, trade_price_code, supplier_id, legacy_status, status, subgroup_id, division_id, item_type, hs_code, is_published, created_at, updated_at",
        )
        .order("item_no", { ascending: true })
        .limit(2000);
      if (filters.search) {
        const term = filters.search.replace(/[%,]/g, "");
        query = query.or(`item_no.ilike.%${term}%,description.ilike.%${term}%`);
      }
      if (filters.status) query = query.eq("status", filters.status);
      if (filters.division) query = query.eq("division_id", filters.division);
      if (filters.itemType) query = query.eq("item_type", filters.itemType);
      if (filters.supplier) query = query.eq("supplier_id", filters.supplier);
      const { data } = await query;
      return (data ?? []) as Item[];
    }, []);
  },
  ["items"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function listItems(filters: ItemFilters = {}): Promise<Item[]> {
  return listItemsCached(filters);
}

const getItemCached = unstable_cache(
  async (id: string): Promise<Item | null> => {
    return safeQuery<Item | null>(async (supabase) => {
      const { data } = await supabase.from("items").select("*").eq("id", id).maybeSingle();
      return (data as Item) ?? null;
    }, null);
  },
  ["item"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getItem(id: string): Promise<Item | null> {
  return getItemCached(id);
}

const getItemByNoCached = unstable_cache(
  async (itemNo: string): Promise<Item | null> => {
    return safeQuery<Item | null>(async (supabase) => {
      const { data } = await supabase.from("items").select("id").eq("item_no", itemNo).maybeSingle();
      return data ? ({ id: data.id } as Item) : null;
    }, null);
  },
  ["item-no"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getItemByNo(itemNo: string): Promise<Item | null> {
  return getItemByNoCached(itemNo);
}

export interface ItemInput {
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
  status: ItemStatus;
  subgroup_id: string | null;
  division_id: string | null;
  item_type: ItemType;
  hs_code: string | null;
}

export async function createItem(input: ItemInput, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("items").insert(input).select("id").single();
  if (error) throw new Error(error.message);
  await logAudit("item.create", "items", data.id, { item_no: input.item_no }, actor);
  return data.id as string;
}

export async function updateItem(id: string, input: Partial<ItemInput>, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("items").update(input).eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit("item.update", "items", id, input, actor);
}

export async function deleteItem(id: string, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit("item.delete", "items", id, {}, actor);
}

export async function setItemStatus(id: string, status: ItemStatus, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("items").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit("item.status", "items", id, { status }, actor);
}

/* ---------------------------- item uoms ---------------------------- */

const listItemUomsCached = unstable_cache(
  async (itemId: string): Promise<ItemUom[]> => {
    return safeQuery<ItemUom[]>(async (supabase) => {
      const { data } = await supabase.from("item_uoms").select("*").eq("item_id", itemId).order("created_at");
      return (data ?? []) as ItemUom[];
    }, []);
  },
  ["item-uoms"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function listItemUoms(itemId: string): Promise<ItemUom[]> {
  return listItemUomsCached(itemId);
}

const listAllItemUomsCached = unstable_cache(
  async (): Promise<ItemUom[]> => {
    return safeQuery<ItemUom[]>(async (supabase) => {
      const { data } = await supabase.from("item_uoms").select("*").order("created_at");
      return (data ?? []) as ItemUom[];
    }, []);
  },
  ["item-uoms-all"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function listAllItemUoms(): Promise<ItemUom[]> {
  return listAllItemUomsCached();
}

export async function upsertItemUom(input: Omit<ItemUom, "id">, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("item_uoms")
    .upsert(input, { onConflict: "item_id,uom_id" });
  if (error) throw new Error(error.message);
  await logAudit("item_uom.upsert", "item_uoms", input.item_id, input, actor);
}

export async function deleteItemUom(id: string, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("item_uoms").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit("item_uom.delete", "item_uoms", id, {}, actor);
}

/* ----------------------------- prices ----------------------------- */

const listPricesCached = unstable_cache(
  async (itemUomId?: string): Promise<ItemUomPrice[]> => {
    return safeQuery<ItemUomPrice[]>(async (supabase) => {
      let query = supabase.from("item_uom_prices").select("*").order("effective_date", { ascending: false });
      if (itemUomId) query = query.eq("item_uom_id", itemUomId);
      const { data } = await query;
      return (data ?? []) as ItemUomPrice[];
    }, []);
  },
  ["prices"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function listPrices(itemUomId?: string): Promise<ItemUomPrice[]> {
  return listPricesCached(itemUomId);
}

const listAllPricesCached = unstable_cache(
  async (): Promise<ItemUomPrice[]> => {
    return safeQuery<ItemUomPrice[]>(async (supabase) => {
      const { data } = await supabase.from("item_uom_prices").select("*").order("effective_date", { ascending: false }).limit(2000);
      return (data ?? []) as ItemUomPrice[];
    }, []);
  },
  ["prices-all"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function listAllPrices(): Promise<ItemUomPrice[]> {
  return listAllPricesCached();
}

export interface PriceRow extends ItemUomPrice {
  item_no: string;
  description: string;
  uom_code: string;
  price_list_code: string;
}

const listPriceRowsCached = unstable_cache(
  async (): Promise<PriceRow[]> => {
    return safeQuery<PriceRow[]>(async (supabase) => {
      const { data } = await supabase
        .from("item_uom_prices")
        .select(
          "*, item_uoms!inner(item_id, uom_id, items(item_no, description), uoms(code)), price_lists(code)",
        )
        .order("effective_date", { ascending: false })
        .limit(2000);
      return (data ?? []).map((row: Record<string, unknown>) => {
        const rel = row.item_uoms as { items?: { item_no?: string; description?: string }; uoms?: { code?: string } } | undefined;
        const list = row.price_lists as { code?: string } | undefined;
        return {
          ...(row as unknown as ItemUomPrice),
          item_no: rel?.items?.item_no ?? "",
          description: rel?.items?.description ?? "",
          uom_code: rel?.uoms?.code ?? "",
          price_list_code: list?.code ?? "",
        };
      }) as PriceRow[];
    }, []);
  },
  ["price-rows"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function listPriceRows(): Promise<PriceRow[]> {
  return listPriceRowsCached();
}

export interface ItemUomOption {
  id: string;
  label: string;
}

const getItemUomOptionsCached = unstable_cache(
  async (): Promise<ItemUomOption[]> => {
    return safeQuery<ItemUomOption[]>(async (supabase) => {
      const { data } = await supabase
        .from("item_uoms")
        .select("id, items(item_no), uoms(code)")
        .order("created_at");
      return (data ?? []).map((row: Record<string, unknown>) => {
        const items = row.items as { item_no?: string } | undefined;
        const uoms = row.uoms as { code?: string } | undefined;
        return { id: row.id as string, label: `${items?.item_no ?? "?"} · ${uoms?.code ?? "?"}` };
      }) as ItemUomOption[];
    }, []);
  },
  ["item-uom-options"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getItemUomOptions(): Promise<ItemUomOption[]> {
  return getItemUomOptionsCached();
}

export interface PriceInput {
  item_uom_id: string;
  price_list_id: string;
  purchasing_cost: number | null;
  avg_cost: number | null;
  selling_price: number | null;
  trade_price_code: string | null;
  tax_code_id: string | null;
  currency: string;
  effective_date: string;
  expiry_date: string | null;
  status: PriceStatus;
}

export async function createPrice(input: PriceInput, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("item_uom_prices").insert(input).select("id").single();
  if (error) throw new Error(error.message);
  await logAudit("price.create", "item_uom_prices", data.id, input, actor);
  return data.id as string;
}

export async function updatePrice(id: string, input: Partial<PriceInput>, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("item_uom_prices").update(input).eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit("price.update", "item_uom_prices", id, input, actor);
}

export async function deletePrice(id: string, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("item_uom_prices").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit("price.delete", "item_uom_prices", id, {}, actor);
}

/* ------------------- generic simple master CRUD ------------------- */

async function simpleList<T>(table: string, order: string): Promise<T[]> {
  return safeQuery<T[]>(async (s) => {
    const { data } = await s.from(table).select("*").order(order);
    return (data ?? []) as T[];
  }, []);
}

export async function createSimple(table: string, input: Record<string, unknown>, entity: string, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from(table).insert(input).select("id").single();
  if (error) throw new Error(error.message);
  await logAudit(`${entity}.create`, table, data.id, input, actor);
  return data.id as string;
}

export async function updateSimple(table: string, id: string, input: Record<string, unknown>, entity: string, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from(table).update(input).eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(`${entity}.update`, table, id, input, actor);
}

export async function deleteSimple(table: string, id: string, entity: string, actor?: string | null) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(`${entity}.delete`, table, id, {}, actor);
}

/* --------------------------- import --------------------------- */

const listImportBatchesCached = unstable_cache(
  async (): Promise<ImportBatch[]> => {
    return safeQuery<ImportBatch[]>(async (supabase) => {
      const { data } = await supabase
        .from("item_import_batches")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      return (data ?? []) as ImportBatch[];
    }, []);
  },
  ["import-batches"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function listImportBatches(): Promise<ImportBatch[]> {
  return listImportBatchesCached();
}

const getImportBatchCached = unstable_cache(
  async (id: string): Promise<ImportBatch | null> => {
    return safeQuery<ImportBatch | null>(async (supabase) => {
      const { data } = await supabase.from("item_import_batches").select("*").eq("id", id).maybeSingle();
      return (data as ImportBatch) ?? null;
    }, null);
  },
  ["import-batch"],
  { revalidate: ITEM_REVALIDATE, tags: [MASTER_TAG] },
);

export async function getImportBatch(id: string): Promise<ImportBatch | null> {
  return getImportBatchCached(id);
}

export async function listImportRows(batchId: string) {
  return safeQuery<{ id: string; row_number: number; item_no: string | null; status: string; errors: unknown }[]>(
    async (supabase) => {
      const { data } = await supabase
        .from("item_import_rows")
        .select("id, row_number, item_no, status, errors")
        .eq("batch_id", batchId)
        .order("row_number")
        .limit(2000);
      return (data ?? []) as { id: string; row_number: number; item_no: string | null; status: string; errors: unknown }[];
    },
    [],
  );
}

const listAuditLogsCached = unstable_cache(
  async (): Promise<AuditLog[]> => {
    return safeQuery<AuditLog[]>(async (supabase) => {
      const { data } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      return (data ?? []) as AuditLog[];
    }, []);
  },
  ["audit-logs"],
  { revalidate: 60, tags: [MASTER_TAG] },
);

export async function listAuditLogs(): Promise<AuditLog[]> {
  return listAuditLogsCached();
}

export { simpleList };
export type { ItemStatus, ItemType, PriceStatus };
