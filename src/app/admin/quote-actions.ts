"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireAdminRole, type AdminUser } from "@/lib/admin/auth";
import { QUOTE_STATUSES, type QuoteStatus } from "@/lib/admin/data";
import type { ActionState } from "@/lib/validation";

async function logActivity(user: AdminUser, action: string, entity: string) {
  try {
    const supabase = await createServerSupabaseClient();
    await supabase.from("activity_logs").insert({ actor: user.email, action, entity });
  } catch {
    /* logging must never block the primary action */
  }
}

function errorState(error: unknown, fallback: string): ActionState {
  console.error(fallback, error);
  return { status: "error", message: fallback };
}

function isQuoteStatus(value: unknown): value is QuoteStatus {
  return typeof value === "string" && (QUOTE_STATUSES as readonly string[]).includes(value);
}

export async function setQuoteStatus(id: string, status: unknown): Promise<ActionState> {
  if (!isQuoteStatus(status)) return { status: "error", message: "Invalid status." };

  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();

    const { data: current } = await supabase
      .from("quote_requests")
      .select("status")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("quote_requests").update({ status }).eq("id", id);
    if (error) return errorState(error, "Could not update the status.");

    if (current && current.status !== status) {
      await supabase.from("quote_request_status_history").insert({
        quote_request_id: id,
        from_status: current.status as string,
        to_status: status,
        changed_by: user.id,
      });
    }

    await logActivity(user, "quote.status", `${id}:${status}`);
    revalidatePath("/admin/quotes");
    revalidatePath(`/admin/quotes/${id}`);
    return { status: "success", message: "Status updated." };
  } catch (error) {
    return errorState(error, "You are not allowed to update quotations.");
  }
}

export async function assignQuote(id: string, assignedTo: string): Promise<ActionState> {
  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("quote_requests")
      .update({ assigned_to: assignedTo || null })
      .eq("id", id);
    if (error) return errorState(error, "Could not assign the quotation.");
    await logActivity(user, "quote.assign", `${id}:${assignedTo}`);
    revalidatePath(`/admin/quotes/${id}`);
    return { status: "success", message: "Quotation assigned." };
  } catch (error) {
    return errorState(error, "You are not allowed to assign quotations.");
  }
}

export async function addQuoteNote(id: string, note: unknown): Promise<ActionState> {
  if (typeof note !== "string" || note.trim().length < 2 || note.length > 2000) {
    return { status: "error", message: "Add a note between 2 and 2000 characters." };
  }
  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("quote_request_notes").insert({ quote_request_id: id, note: note.trim() });
    if (error) return errorState(error, "Could not save the note.");
    await logActivity(user, "quote.note", id);
    revalidatePath(`/admin/quotes/${id}`);
    return { status: "success", message: "Note added." };
  } catch (error) {
    return errorState(error, "You are not allowed to add notes.");
  }
}

export async function setApprovedPrice(itemId: string, price: unknown): Promise<ActionState> {
  const value = typeof price === "string" ? price.trim() : price;
  if (value === "" || value === null || value === undefined) {
    try {
      const user = await requireAdminRole(["admin", "staff"]);
      const supabase = await createServerSupabaseClient();
      const { error } = await supabase.from("quote_request_items").update({ approved_price: null }).eq("id", itemId);
      if (error) return errorState(error, "Could not clear the price.");
      await logActivity(user, "quote.price.clear", itemId);
      revalidatePath("/admin/quotes");
      return { status: "success", message: "Approved price cleared." };
    } catch (error) {
      return errorState(error, "You are not allowed to edit prices.");
    }
  }

  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0 || numeric > 1_000_000) {
    return { status: "error", message: "Enter a valid approved price." };
  }

  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("quote_request_items")
      .update({ approved_price: numeric })
      .eq("id", itemId);
    if (error) return errorState(error, "Could not save the price.");
    await logActivity(user, "quote.price", `${itemId}:${numeric}`);
    revalidatePath("/admin/quotes");
    return { status: "success", message: "Approved price saved." };
  } catch (error) {
    return errorState(error, "You are not allowed to edit prices.");
  }
}

export async function recordAcceptance(id: string, accepted: unknown): Promise<ActionState> {
  if (accepted !== true && accepted !== false) {
    return { status: "error", message: "Invalid acceptance value." };
  }
  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("quote_requests")
      .update({ accepted_at: accepted ? new Date().toISOString() : null })
      .eq("id", id);
    if (error) return errorState(error, "Could not record acceptance.");
    await logActivity(user, accepted ? "quote.accept" : "quote.unaccept", id);
    revalidatePath(`/admin/quotes/${id}`);
    return { status: "success", message: accepted ? "Acceptance recorded." : "Acceptance cleared." };
  } catch (error) {
    return errorState(error, "You are not allowed to record acceptance.");
  }
}

export async function fetchQuoteNotes(
  id: string,
): Promise<{ id: string; note: string; created_at: string }[]> {
  try {
    await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("quote_request_notes")
      .select("id, note, created_at")
      .eq("quote_request_id", id)
      .order("created_at", { ascending: true });
    return (data ?? []) as { id: string; note: string; created_at: string }[];
  } catch {
    return [];
  }
}