"use server";

import { headers } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import {
  enquirySchema,
  enquiryStatusSchema,
  flattenErrors,
  type ActionState,
} from "@/lib/validation";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const globalStore = globalThis as typeof globalThis & {
  __redaRateLimit?: Map<string, number[]>;
};
const rateLimit = (globalStore.__redaRateLimit ??= new Map<string, number[]>());

async function clientKey() {
  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return ip;
}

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

export async function submitEnquiry(input: unknown): Promise<ActionState> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", errors: flattenErrors(parsed.error) };
  }

  const { company, ...data } = parsed.data;
  if (company) {
    // Silently drop automated submissions without storing them.
    return { status: "success", message: "Thank you — we will be in touch shortly." };
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      status: "error",
      message:
        "Online enquiries are temporarily unavailable. Please call +254 768 341 575 or email info@redasupplies.co.ke and we will help you directly.",
    };
  }

  if (isRateLimited(`${await clientKey()}:${data.phone}`)) {
    return {
      status: "error",
      message: "You have sent several enquiries recently. Please call us on +254 768 341 575 so we can help faster.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const reference = `REDA-${Date.now().toString(36).toUpperCase()}`;
    const { error } = await supabase.from("enquiries").insert({
      ...data,
      reference,
      status: "new",
      source: "website",
    });
    if (error) {
      console.error("enquiry insert failed", error.message);
      return {
        status: "error",
        message: "We could not send your enquiry. Please try again, or call +254 768 341 575.",
      };
    }
    return {
      status: "success",
      message: "Thank you — your enquiry has been received. Our team will reply within 24 hours.",
      reference,
    };
  } catch {
    return {
      status: "error",
      message: "We could not send your enquiry. Please try again, or call +254 768 341 575.",
    };
  }
}

export async function updateEnquiryStatus(id: string, status: unknown): Promise<ActionState> {
  const parsed = enquiryStatusSchema.safeParse(status);
  if (!parsed.success) return { status: "error", message: "Invalid status." };

  try {
    await requireRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("enquiries").update({ status: parsed.data }).eq("id", id);
    if (error) return { status: "error", message: "Could not update the enquiry." };
    return { status: "success", message: "Status updated." };
  } catch {
    return { status: "error", message: "You are not allowed to update enquiries." };
  }
}

export async function addEnquiryNote(id: string, note: unknown): Promise<ActionState> {
  if (typeof note !== "string" || note.trim().length < 2 || note.length > 2000) {
    return { status: "error", message: "Add a note between 2 and 2000 characters." };
  }

  try {
    await requireRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("enquiry_notes").insert({ enquiry_id: id, note: note.trim() });
    if (error) return { status: "error", message: "Could not save the note." };
    return { status: "success", message: "Note added." };
  } catch {
    return { status: "error", message: "You are not allowed to add notes." };
  }
}