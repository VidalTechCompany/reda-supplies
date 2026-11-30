/**
 * Client-safe quotation types and constants.
 * Kept separate from lib/admin/data.ts (which imports next/headers) so
 * Client Components can import these without pulling in server-only code.
 */

export const QUOTE_STATUSES = [
  "NEW",
  "UNDER_REVIEW",
  "QUOTED",
  "ACCEPTED",
  "REJECTED",
  "COMPLETED",
  "CLOSED",
] as const;

export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export interface AdminQuoteItem {
  id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string | null;
  variant: string;
  unit: string;
  unit_price: number;
  approved_price: number | null;
  quantity: number;
  min_order_qty: number;
  image: string | null;
}

export interface AdminQuoteRequest {
  id: string;
  reference: string;
  full_name: string;
  phone: string;
  email: string | null;
  location: string;
  instructions: string | null;
  status: QuoteStatus;
  assigned_to: string | null;
  accepted_at: string | null;
  created_at: string;
  item_count: number;
}

export interface AdminQuoteNote {
  id: string;
  note: string;
  created_at: string;
}

export interface AdminQuoteStatusChange {
  id: string;
  from_status: string | null;
  to_status: string;
  created_at: string;
}

export interface QuoteDetail {
  request: AdminQuoteRequest;
  items: AdminQuoteItem[];
  notes: AdminQuoteNote[];
  history: AdminQuoteStatusChange[];
}