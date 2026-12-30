"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { complaintSchema, feedbackSchema, improvementSchema, supportTicketSchema, type CustomerExperienceActionState } from "@/lib/customer-experience";
import { flattenErrors } from "@/lib/validation";

function validationError(message: string, errors?: Record<string, string[] | undefined>) {
  return { status: "error" as const, message, errors };
}

async function findProfileByEmail(email: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ?? null;
}

export async function submitSupportTicket(input: unknown): Promise<CustomerExperienceActionState> {
  const parsed = supportTicketSchema.safeParse(input);
  if (!parsed.success) {
    return validationError("Please check the highlighted fields.", flattenErrors(parsed.error));
  }

  try {
    const supabase = await createServerSupabaseClient();
    const reference = `SUP-${Date.now().toString(36).toUpperCase()}`;
    const trackingToken = `TRK-${Date.now().toString(36).toUpperCase()}`;
    const { data, error } = await supabase
      .from("support_tickets")
      .insert({
        reference,
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        category: parsed.data.category,
        subject: parsed.data.subject,
        description: parsed.data.description,
        status: "NEW",
        tracking_token: trackingToken,
      })
      .select("id, reference")
      .single();
    if (error || !data) throw new Error(error?.message ?? "insert failed");
    return {
      status: "success",
      message: "Support request received. Save your tracking token.",
      reference: data.reference,
      trackingToken,
    };
  } catch {
    return validationError("We could not send your support request. Please call +254 768 341 575.");
  }
}

export async function submitComplaint(input: unknown): Promise<CustomerExperienceActionState> {
  const parsed = complaintSchema.safeParse(input);
  if (!parsed.success) {
    return validationError("Please check the highlighted fields.", flattenErrors(parsed.error));
  }

  try {
    const profile = await findProfileByEmail(parsed.data.email);
    if (!profile) {
      return validationError("We could not find a customer profile for that email. Please contact us to file a complaint.");
    }

    const supabase = await createServerSupabaseClient();
    const reference = `CRM-${Date.now().toString(36).toUpperCase()}`;
    const { data, error } = await supabase
      .from("crm_cases")
      .insert({
        reference,
        case_type: "COMPLAINT",
        status: "NEW",
        priority: "MEDIUM",
        customer_id: profile.id,
      })
      .select("id, reference")
      .single();
    if (error || !data) throw new Error(error?.message ?? "insert failed");
    return {
      status: "success",
      message: "Complaint submitted. Our team will review it.",
      reference: data.reference,
    };
  } catch {
    return validationError("We could not submit your complaint. Please call +254 768 341 575.");
  }
}

export async function submitFeedback(input: unknown): Promise<CustomerExperienceActionState> {
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) {
    return validationError("Please check the highlighted fields.", flattenErrors(parsed.error));
  }

  try {
    let customer_id: string | null = null;
    if (!parsed.data.isAnonymous && parsed.data.email) {
      const profile = await findProfileByEmail(parsed.data.email as string);
      if (!profile) {
        return validationError("We could not find a customer profile for that email. Please contact us.");
      }
      customer_id = profile.id;
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("crm_feedback").insert({
      category: parsed.data.category,
      rating: parsed.data.rating ?? null,
      product_or_service: parsed.data.productOrService ?? null,
      description: parsed.data.description ?? null,
      suggestion: parsed.data.suggestion ?? null,
      is_anonymous: parsed.data.isAnonymous,
      customer_id,
    });
    if (error) throw new Error(error.message);
    return {
      status: "success",
      message: parsed.data.isAnonymous
        ? "Thank you. Your anonymous feedback has been received."
        : "Thank you. Your feedback has been received.",
    };
  } catch {
    return validationError("We could not send your feedback. Please try again later.");
  }
}

export async function submitImprovement(input: unknown): Promise<CustomerExperienceActionState> {
  const parsed = improvementSchema.safeParse(input);
  if (!parsed.success) {
    return validationError("Please check the highlighted fields.", flattenErrors(parsed.error));
  }

  try {
    const supabase = await createServerSupabaseClient();
    const reference = `IMPROVE-${Date.now().toString(36).toUpperCase()}`;
    const { error } = await supabase.from("crm_improvement_actions").insert({
      reference,
      title: parsed.data.title,
      problem_statement: parsed.data.problemStatement,
      proposed_action: parsed.data.proposedAction,
    });
    if (error) throw new Error(error.message);
    return {
      status: "success",
      message: "Improvement suggestion submitted. Our team will review it.",
      reference,
    };
  } catch {
    return validationError("We could not submit your improvement suggestion. Please try again later.");
  }
}

export async function getSupportTicket(token: string): Promise<Record<string, unknown> | null> {
  if (typeof token !== "string" || token.trim().length < 4) return null;
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("get_support_ticket_by_token", {
      p_token: token.trim(),
    });
    if (error) {
      console.error("support ticket lookup failed", error.message);
      return null;
    }
    return (data as Record<string, unknown> | null) ?? null;
  } catch {
    return null;
  }
}
