export type ItemType = "StockItem" | "Service";
export type ItemStatus = "unpublished" | "published" | "archived";
export type ReviewStatus = "ok" | "review" | "invalid";
export type PriceStatus = "active" | "expired" | "disabled";
export type ImportMode = "create" | "update" | "upsert";

export interface Division {
  code: string;
  name: string;
  sort_order: number;
  active: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  active: boolean;
}

export interface Subgroup {
  id: string;
  name: string;
  division_id: string | null;
  active: boolean;
}

export interface Uom {
  id: string;
  code: string;
  name: string;
  description: string | null;
  allows_decimal: boolean;
  base_unit_id: string | null;
  active: boolean;
}

export interface TaxCode {
  id: string;
  code: string;
  name: string | null;
  rate: number | null;
  active: boolean;
}

export interface PriceList {
  id: string;
  code: string;
  name: string;
  description: string | null;
  active: boolean;
}

export interface Item {
  id: string;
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
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ItemUom {
  id: string;
  item_id: string;
  uom_id: string;
  pack_size: number | null;
  units_per_pack: number | null;
  is_default: boolean;
  is_purchasing: boolean;
  is_selling: boolean;
  review_status: ReviewStatus;
}

export interface ItemUomPrice {
  id: string;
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

export interface ImportBatch {
  id: string;
  filename: string;
  file_type: string;
  mode: ImportMode;
  status: "staged" | "dry_run" | "committed" | "failed";
  total_rows: number;
  inserted_count: number;
  updated_count: number;
  skipped_count: number;
  failed_count: number;
  created_at: string;
  completed_at: string | null;
}

export interface AuditLog {
  id: string;
  actor: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  details: unknown;
  created_at: string;
}

export interface MasterLookups {
  divisions: Division[];
  suppliers: Supplier[];
  subgroups: Subgroup[];
  uoms: Uom[];
  taxCodes: TaxCode[];
  priceLists: PriceList[];
}