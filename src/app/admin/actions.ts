"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireAdminRole, type AdminUser } from "@/lib/admin/auth";
import { CATEGORIES } from "@/lib/data";
import {
  articleSchema,
  enquiryStatusSchema,
  flattenErrors,
  productSchema,
  type ActionState,
} from "@/lib/validation";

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

export async function saveProduct(input: unknown): Promise<ActionState> {
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", errors: flattenErrors(parsed.error) };
  }

  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { id, ...values } = parsed.data as typeof parsed.data & { id?: string };
    const payload = {
      ...values,
      old_price: values.oldPrice === "" || values.oldPrice === undefined ? null : values.oldPrice,
      category_label: CATEGORIES.find((category) => category.value === values.category)?.label ?? values.category,
      updated_at: new Date().toISOString(),
    };

    if (id) {
      const { error } = await supabase.from("products").update(payload).eq("id", id);
      if (error) return errorState(error, "Could not update the product.");
      await logActivity(user, "product.update", values.slug);
      revalidatePath("/admin/products");
      revalidatePath("/products");
      return { status: "success", message: "Product updated." };
    }

    const { error } = await supabase.from("products").insert({ ...payload, slug: values.slug });
    if (error) return errorState(error, "Could not create the product. The slug may already exist.");
    await logActivity(user, "product.create", values.slug);
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { status: "success", message: "Product created." };
  } catch (error) {
    return errorState(error, "You are not allowed to manage products.");
  }
}

export async function deleteProduct(id: string): Promise<ActionState> {
  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return errorState(error, "Could not delete the product.");
    await logActivity(user, "product.delete", id);
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { status: "success", message: "Product deleted." };
  } catch (error) {
    return errorState(error, "You are not allowed to delete products.");
  }
}

export async function saveArticle(input: unknown): Promise<ActionState> {
  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", errors: flattenErrors(parsed.error) };
  }

  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { id, ...values } = parsed.data as typeof parsed.data & { id?: string };
    const payload = {
      title: values.title,
      slug: values.slug,
      excerpt: values.excerpt ?? "",
      content: values.content,
      cover_image: values.coverImage,
      author: values.author || user.name,
      tags: values.tags
        ? values.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
        : [],
      status: values.status,
      published_at: values.status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    if (id) {
      const { error } = await supabase.from("articles").update(payload).eq("id", id);
      if (error) return errorState(error, "Could not update the article.");
      await logActivity(user, "article.update", values.slug);
    } else {
      const { error } = await supabase.from("articles").insert(payload);
      if (error) return errorState(error, "Could not create the article. The slug may already exist.");
      await logActivity(user, "article.create", values.slug);
    }

    revalidatePath("/admin/news");
    revalidatePath("/news");
    return { status: "success", message: values.status === "published" ? "Article published." : "Draft saved." };
  } catch (error) {
    return errorState(error, "You are not allowed to manage articles.");
  }
}

export async function deleteArticle(id: string): Promise<ActionState> {
  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("articles").delete().eq("id", id);
    if (error) return errorState(error, "Could not delete the article.");
    await logActivity(user, "article.delete", id);
    revalidatePath("/admin/news");
    revalidatePath("/news");
    return { status: "success", message: "Article deleted." };
  } catch (error) {
    return errorState(error, "You are not allowed to delete articles.");
  }
}

export async function setEnquiryStatus(id: string, status: unknown): Promise<ActionState> {
  const parsed = enquiryStatusSchema.safeParse(status);
  if (!parsed.success) return { status: "error", message: "Invalid status." };

  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("enquiries").update({ status: parsed.data }).eq("id", id);
    if (error) return errorState(error, "Could not update the enquiry.");
    await logActivity(user, "enquiry.status", `${id}:${parsed.data}`);
    revalidatePath("/admin/enquiries");
    return { status: "success", message: "Status updated." };
  } catch (error) {
    return errorState(error, "You are not allowed to update enquiries.");
  }
}

export async function assignEnquiry(id: string, assignedTo: string): Promise<ActionState> {
  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("enquiries")
      .update({ assigned_to: assignedTo || null })
      .eq("id", id);
    if (error) return errorState(error, "Could not assign the enquiry.");
    await logActivity(user, "enquiry.assign", `${id}:${assignedTo}`);
    revalidatePath("/admin/enquiries");
    return { status: "success", message: "Enquiry assigned." };
  } catch (error) {
    return errorState(error, "You are not allowed to assign enquiries.");
  }
}

export async function addEnquiryNote(id: string, note: unknown): Promise<ActionState> {
  if (typeof note !== "string" || note.trim().length < 2 || note.length > 2000) {
    return { status: "error", message: "Add a note between 2 and 2000 characters." };
  }

  try {
    const user = await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("enquiry_notes").insert({ enquiry_id: id, note: note.trim() });
    if (error) return errorState(error, "Could not save the note.");
    await logActivity(user, "enquiry.note", id);
    revalidatePath("/admin/enquiries");
    return { status: "success", message: "Note added." };
  } catch (error) {
    return errorState(error, "You are not allowed to add notes.");
  }
}

export async function setUserRole(id: string, role: unknown): Promise<ActionState> {
  if (role !== "admin" && role !== "staff") return { status: "error", message: "Invalid role." };

  try {
    const user = await requireAdminRole(["admin"]);
    if (user.id === id) return { status: "error", message: "You cannot change your own role." };
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
    if (error) return errorState(error, "Could not update the role.");
    await logActivity(user, "user.role", `${id}:${role}`);
    revalidatePath("/admin/users");
    return { status: "success", message: "Role updated." };
  } catch (error) {
    return errorState(error, "Only administrators can change roles.");
  }
}

export async function fetchEnquiryNotes(
  id: string,
): Promise<{ id: string; note: string; created_at: string }[]> {
  try {
    await requireAdminRole(["admin", "staff"]);
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("enquiry_notes")
      .select("id, note, created_at")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: true });
    return (data ?? []) as { id: string; note: string; created_at: string }[];
  } catch {
    return [];
  }
}

export async function saveSettings(input: unknown): Promise<ActionState> {
  const data = input as Record<string, unknown>;
  const companyName = String(data.company_name ?? "").trim();
  const phone = String(data.phone ?? "").trim();
  const email = String(data.email ?? "").trim();
  const whatsapp = String(data.whatsapp ?? "").trim();
  const location = String(data.location ?? "").trim();

  if (companyName.length < 2 || phone.length < 7 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "Enter a company name, phone number and valid email." };
  }

  try {
    const user = await requireAdminRole(["admin"]);
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("settings")
      .upsert({ id: 1, company_name: companyName, phone, email, whatsapp, location });
    if (error) return errorState(error, "Could not save settings.");
    await logActivity(user, "settings.update", "site");
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { status: "success", message: "Settings saved." };
  } catch (error) {
    return errorState(error, "Only administrators can change settings.");
  }
}