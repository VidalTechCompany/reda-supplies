"use server";

import { headers } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { quotationSchema, flattenErrors, type ActionState } from "@/lib/validation";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const globalStore = globalThis as typeof globalThis & {
  __redaQuotationRateLimit?: Map<string, number[]>;
};
const rateLimit = (globalStore.__redaQuotationRateLimit ??= new Map<string, number[]>());

function isRateLimited(key: string) {
  const now = Date.now();
  const hits = (rateLimit.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    rateLimit.set(key, hits);
    return true;
  }
  hits.push(now);
  rateLimit.set(key, hits);
  return false;
}

function mapFunctionError(message: string): string {
  const code = message.split(":").pop()?.trim() ?? message;
  switch (code) {
    case "invalid_name":
      return "Please enter your full name.";
    case "invalid_phone":
      return "Enter a valid phone number.";
    case "invalid_location":
      return "Enter your town or county.";
    case "empty_cart":
      return "Your cart is empty. Add seedlings before requesting a quote.";
    case "too_many_items":
      return "Your cart has too many different products. Please split the request.";
    case "invalid_quantity":
      return "One of the quantities is invalid. Please review your cart.";
    case "product_missing":
    case "product_unpublished":
      return "One of the products is no longer available. Please review your cart and try again.";
    case "product_out_of_stock":
      return "One of the products is currently out of stock. Please remove it and try again.";
    case "below_min_order":
      return "A product is below its minimum order quantity. Please update the quantity.";
    case "insufficient_stock":
      return "We do not have enough stock for one of the products. Please reduce the quantity.";
    default:
      return "We could not submit your request. Please call +254 768 341 575.";
  }
}

export async function submitQuotation(input: unknown): Promise<ActionState> {
  const parsed = quotationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      errors: flattenErrors(parsed.error),
    };
  }

  const { company, ...data } = parsed.data;
  // Honeypot: silently accept bots without storing anything.
  if (company) {
    return { status: "success", message: "Thank you — we will be in touch shortly." };
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      status: "error",
      message:
        "Online quotations are temporarily unavailable. Please call +254 768 341 575 or email info@redasupplies.co.ke.",
    };
  }

  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(`${ip}:${data.phone}`)) {
    return {
      status: "error",
      message:
        "You have sent several requests recently. Please call +254 768 341 575 and we will quote you directly.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data: result, error } = await supabase.rpc("submit_quote_request", {
      p_token: data.token,
      p_full_name: data.fullName,
      p_phone: data.phone,
      p_email: data.email ?? "",
      p_location: data.location,
      p_instructions: data.instructions ?? "",
      p_items: data.items,
    });

    if (error) {
      // A concurrent duplicate insert surfaces as a unique violation — recover the reference.
      if (error.code === "23505" || error.message?.includes("duplicate key")) {
        const { data: existing } = await supabase
          .from("quote_requests")
          .select("reference")
          .eq("submission_token", data.token)
          .maybeSingle();
        if (existing?.reference) {
          return {
            status: "success",
            message: "Thank you — your quote request has already been received.",
            reference: existing.reference,
          };
        }
      }
      console.error("submit_quote_request failed", error.message);
      return { status: "error", message: mapFunctionError(error.message ?? "") };
    }

    const reference = (result as { reference?: string } | null)?.reference;
    if (!reference) {
      return { status: "error", message: "We could not submit your request. Please try again." };
    }

    return {
      status: "success",
      message: "Thank you — your quotation request has been received. Our team will respond within 24 hours.",
      reference,
    };
  } catch (error) {
    console.error("submitQuotation failed", error);
    return { status: "error", message: "We could not submit your request. Please try again." };
  }
}

export type AvailabilityMap = Record<string, "unpublished" | "out-of-stock" | "insufficient-stock" | undefined>;

/**
 * Re-queries current product state so the cart can flag lines that became
 * unpublished, out of stock or short on stock. Authoritative checks still
 * happen inside the database function at submit time.
 */
export async function checkCartAvailability(
  items: { id: string; quantity: number }[],
): Promise<AvailabilityMap> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {};
  }
  if (!Array.isArray(items) || items.length === 0) return {};

  try {
    const supabase = await createServerSupabaseClient();
    const ids = items.map((item) => item.id).filter((id) => typeof id === "string" && id.length > 0);
    if (ids.length === 0) return {};

    const { data } = await supabase
      .from("products")
      .select("id, status, in_stock, stock_quantity")
      .in("id", ids);

    const byId = new Map<string, { status: string; in_stock: boolean; stock_quantity: number }>();
    for (const row of (data ?? []) as { id: string; status: string; in_stock: boolean; stock_quantity: number }[]) {
      byId.set(row.id, row);
    }

    const availability: AvailabilityMap = {};
    for (const item of items) {
      const product = byId.get(item.id);
      if (!product || product.status !== "published") {
        availability[item.id] = "unpublished";
        continue;
      }
      if (!product.in_stock) {
        availability[item.id] = "out-of-stock";
        continue;
      }
      if (typeof item.quantity === "number" && product.stock_quantity < item.quantity) {
        availability[item.id] = "insufficient-stock";
      }
    }
    return availability;
  } catch {
    return {};
  }
}