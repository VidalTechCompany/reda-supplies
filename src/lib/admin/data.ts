import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  old_price: number | null;
  short_description: string | null;
  description: string | null;
  images: string[] | null;
  height: string | null;
  pot_size: string | null;
  care_level: string | null;
  sunlight: string | null;
  watering: string | null;
  stock_quantity: number;
  in_stock: boolean;
  status: string;
  image: string;
  featured: boolean;
  bestseller: boolean | null;
  new_arrival: boolean | null;
}

export interface AdminArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  tags: string[] | null;
  author: string | null;
  status: string;
  cover_image: string;
  published_at: string | null;
  updated_at: string | null;
}

export interface AdminEnquiry {
  id: string;
  reference: string | null;
  full_name: string;
  phone: string;
  email: string | null;
  location: string | null;
  product: string | null;
  message: string | null;
  status: string;
  assigned_to: string | null;
  created_at: string;
}

export interface AdminProfile {
  id: string;
  full_name: string | null;
  role: string;
}

export interface ActivityLog {
  id: string;
  actor: string | null;
  action: string;
  entity: string | null;
  created_at: string;
}

export interface SiteSettings {
  company_name: string;
  phone: string;
  email: string;
  whatsapp: string;
  location: string;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  company_name: "Reda Supplies",
  phone: "+254 768 341 575",
  email: "info@redasupplies.co.ke",
  whatsapp: "254768341575",
  location: "Makutano-Rukanga, off Nairobi–Nyeri Highway, Kenya",
};

async function safeQuery<T>(run: (supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>) => Promise<T>, fallback: T): Promise<T> {
  if (!isSupabaseConfigured()) return fallback;
  try {
    const supabase = await createServerSupabaseClient();
    return await run(supabase);
  } catch {
    return fallback;
  }
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  return safeQuery(async (supabase) => {
    const { data } = await supabase
      .from("products")
      .select(
        "id, name, slug, category, price, old_price, short_description, description, images, height, pot_size, care_level, sunlight, watering, stock_quantity, in_stock, status, image, featured, bestseller, new_arrival",
      )
      .order("created_at", { ascending: false });
    return (data ?? []) as AdminProduct[];
  }, []);
}

export async function getAdminArticles(): Promise<AdminArticle[]> {
  return safeQuery(async (supabase) => {
    const { data } = await supabase
      .from("articles")
      .select("id, title, slug, excerpt, content, tags, author, status, cover_image, published_at, updated_at")
      .order("updated_at", { ascending: false });
    return (data ?? []) as AdminArticle[];
  }, []);
}

export async function getAdminEnquiries(): Promise<AdminEnquiry[]> {
  return safeQuery(async (supabase) => {
    const { data } = await supabase
      .from("enquiries")
      .select("id, reference, full_name, phone, email, location, product, message, status, assigned_to, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    return (data ?? []) as AdminEnquiry[];
  }, []);
}

export async function getEnquiryNotes(enquiryId: string): Promise<{ id: string; note: string; created_at: string }[]> {
  return safeQuery(async (supabase) => {
    const { data } = await supabase
      .from("enquiry_notes")
      .select("id, note, created_at")
      .eq("enquiry_id", enquiryId)
      .order("created_at", { ascending: true });
    return (data ?? []) as { id: string; note: string; created_at: string }[];
  }, []);
}

export async function getAdminProfiles(): Promise<AdminProfile[]> {
  return safeQuery(async (supabase) => {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .order("full_name", { ascending: true });
    return (data ?? []) as AdminProfile[];
  }, []);
}

export async function getActivityLogs(): Promise<ActivityLog[]> {
  return safeQuery(async (supabase) => {
    const { data } = await supabase
      .from("activity_logs")
      .select("id, actor, action, entity, created_at")
      .order("created_at", { ascending: false })
      .limit(60);
    return (data ?? []) as ActivityLog[];
  }, []);
}

export async function getSettings(): Promise<SiteSettings> {
  return safeQuery(async (supabase) => {
    const { data } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return DEFAULT_SETTINGS;
    return {
      company_name: data.company_name ?? DEFAULT_SETTINGS.company_name,
      phone: data.phone ?? DEFAULT_SETTINGS.phone,
      email: data.email ?? DEFAULT_SETTINGS.email,
      whatsapp: data.whatsapp ?? DEFAULT_SETTINGS.whatsapp,
      location: data.location ?? DEFAULT_SETTINGS.location,
    };
  }, DEFAULT_SETTINGS);
}

export async function getDashboardStats() {
  return safeQuery(
    async (supabase) => {
      const [products, enquiries, articles, lowStock] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("articles").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }).lte("stock_quantity", 10),
      ]);
      return {
        products: products.count ?? 0,
        newEnquiries: enquiries.count ?? 0,
        articles: articles.count ?? 0,
        lowStock: lowStock.count ?? 0,
      };
    },
    { products: 0, newEnquiries: 0, articles: 0, lowStock: 0 },
  );
}