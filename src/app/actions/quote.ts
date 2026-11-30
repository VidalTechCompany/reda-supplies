"use server";

import { headers } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { quoteSchema, flattenErrors, type ActionState } from "@/lib/validation";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const globalStore = globalThis as typeof globalThis & {
  __redaQuoteRateLimit?: Map<string, number[]>;
};
const rateLimit = (globalStore.__redaQuoteRateLimit ??= new Map<string, number[]>());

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

export async function submitQuote(input: unknown): Promise<ActionState> {
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", errors: flattenErrors(parsed.error) };
  }

  const { company, ...data } = parsed.data;
  if (company) return { status: "success", message: "Thank you — we will be in touch shortly." };

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      status: "error",
      message:
        "Online quotes are temporarily unavailable. Please call +254 768 341 575 or email info@redasupplies.co.ke.",
    };
  }

  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(`${ip}:${data.phone}`)) {
    return {
      status: "error",
      message: "You have sent several requests recently. Please call +254 768 341 575 and we will quote you directly.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const reference = `REDA-Q-${Date.now().toString(36).toUpperCase()}`;
    const { error } = await supabase.from("enquiries").insert({
      ...data,
      reference,
      status: "new",
      source: "quote",
      message: [data.products, data.quantity ? `Quantity: ${data.quantity}` : "", data.timeline ? `Timeline: ${data.timeline}` : "", data.message ?? ""]
        .filter(Boolean)
        .join("\n"),
      location: data.county,
    });
    if (error) {
      console.error("quote insert failed", error.message);
      return { status: "error", message: "We could not send your request. Please call +254 768 341 575." };
    }
    return {
      status: "success",
      message: "Thank you — your quote request has been received. Our team will respond within 24 hours.",
      reference,
    };
  } catch {
    return { status: "error", message: "We could not send your request. Please call +254 768 341 575." };
  }
}