import { unstable_cache } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/admin/auth";
import type {
  AdminQuoteItem,
  AdminQuoteNote,
  AdminQuoteRequest,
  AdminQuoteStatusChange,
  QuoteDetail,
  QuoteStatus,
} from "@/lib/admin/quote-types";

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

export * from "@/lib/admin/quote-types";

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

const ADMIN_TAG = "admin";
const ADMIN_STATIC_REVALIDATE = 3600;
const ADMIN_DYNAMIC_REVALIDATE = 60;

async function safeQuery<T>(run: (supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>) => Promise<T>, fallback: T): Promise<T> {
  if (!isSupabaseConfigured()) return fallback;
  try {
    const supabase = await createServerSupabaseClient();
    return await run(supabase);
  } catch {
    return fallback;
  }
}

const getAdminProductsCached = unstable_cache(
  async (): Promise<AdminProduct[]> => {
    return safeQuery(async (supabase) => {
      const { data } = await supabase
        .from("products")
        .select(
          "id, name, slug, category, price, old_price, short_description, description, images, height, pot_size, care_level, sunlight, watering, stock_quantity, in_stock, status, image, featured, bestseller, new_arrival",
        )
        .order("created_at", { ascending: false });
      return (data ?? []) as AdminProduct[];
    }, []);
  },
  ["admin-products"],
  { revalidate: ADMIN_STATIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getAdminProducts(): Promise<AdminProduct[]> {
  return getAdminProductsCached();
}

const getAdminArticlesCached = unstable_cache(
  async (): Promise<AdminArticle[]> => {
    return safeQuery(async (supabase) => {
      const { data } = await supabase
        .from("articles")
        .select("id, title, slug, excerpt, content, tags, author, status, cover_image, published_at, updated_at")
        .order("updated_at", { ascending: false });
      return (data ?? []) as AdminArticle[];
    }, []);
  },
  ["admin-articles"],
  { revalidate: ADMIN_STATIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getAdminArticles(): Promise<AdminArticle[]> {
  return getAdminArticlesCached();
}

const getAdminEnquiriesCached = unstable_cache(
  async (): Promise<AdminEnquiry[]> => {
    return safeQuery(async (supabase) => {
      const { data } = await supabase
        .from("enquiries")
        .select("id, reference, full_name, phone, email, location, product, message, status, assigned_to, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      return (data ?? []) as AdminEnquiry[];
    }, []);
  },
  ["admin-enquiries"],
  { revalidate: ADMIN_DYNAMIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getAdminEnquiries(): Promise<AdminEnquiry[]> {
  return getAdminEnquiriesCached();
}

const getEnquiryNotesCached = unstable_cache(
  async (enquiryId: string): Promise<{ id: string; note: string; created_at: string }[]> => {
    return safeQuery(async (supabase) => {
      const { data } = await supabase
        .from("enquiry_notes")
        .select("id, note, created_at")
        .eq("enquiry_id", enquiryId)
        .order("created_at", { ascending: true });
      return (data ?? []) as { id: string; note: string; created_at: string }[];
    }, []);
  },
  ["enquiry-notes"],
  { revalidate: ADMIN_DYNAMIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getEnquiryNotes(enquiryId: string): Promise<{ id: string; note: string; created_at: string }[]> {
  return getEnquiryNotesCached(enquiryId);
}

const getAdminProfilesCached = unstable_cache(
  async (): Promise<AdminProfile[]> => {
    return safeQuery(async (supabase) => {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .order("full_name", { ascending: true });
      return (data ?? []) as AdminProfile[];
    }, []);
  },
  ["admin-profiles"],
  { revalidate: ADMIN_STATIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getAdminProfiles(): Promise<AdminProfile[]> {
  return getAdminProfilesCached();
}

const getActivityLogsCached = unstable_cache(
  async (): Promise<ActivityLog[]> => {
    return safeQuery(async (supabase) => {
      const { data } = await supabase
        .from("activity_logs")
        .select("id, actor, action, entity, created_at")
        .order("created_at", { ascending: false })
        .limit(60);
      return (data ?? []) as ActivityLog[];
    }, []);
  },
  ["admin-activity-logs"],
  { revalidate: ADMIN_DYNAMIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getActivityLogs(): Promise<ActivityLog[]> {
  return getActivityLogsCached();
}

const getAdminQuoteRequestsCached = unstable_cache(
  async (): Promise<AdminQuoteRequest[]> => {
    return safeQuery(async (supabase) => {
      const { data } = await supabase
        .from("quote_requests")
        .select(
          "id, reference, full_name, phone, email, location, instructions, status, assigned_to, accepted_at, created_at, quote_request_items(count)",
        )
        .order("created_at", { ascending: false })
        .limit(200);
      return (data ?? []).map((row: Record<string, unknown>) => {
        const items = row.quote_request_items as { count: number }[] | undefined;
        return {
          id: row.id as string,
          reference: row.reference as string,
          full_name: row.full_name as string,
          phone: row.phone as string,
          email: (row.email as string) ?? null,
          location: (row.location as string) ?? "",
          instructions: (row.instructions as string) ?? null,
          status: row.status as QuoteStatus,
          assigned_to: (row.assigned_to as string) ?? null,
          accepted_at: (row.accepted_at as string) ?? null,
          created_at: row.created_at as string,
          item_count: items?.[0]?.count ?? 0,
        };
      }) as AdminQuoteRequest[];
    }, []);
  },
  ["admin-quote-requests"],
  { revalidate: ADMIN_DYNAMIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getAdminQuoteRequests(): Promise<AdminQuoteRequest[]> {
  return getAdminQuoteRequestsCached();
}

const getQuoteDetailCached = unstable_cache(
  async (id: string): Promise<QuoteDetail | null> => {
    return safeQuery(async (supabase) => {
      const { data: request } = await supabase
        .from("quote_requests")
        .select(
          "id, reference, full_name, phone, email, location, instructions, status, assigned_to, accepted_at, created_at",
        )
        .eq("id", id)
        .maybeSingle();
      if (!request) return null;

      const [items, notes, history] = await Promise.all([
        supabase
          .from("quote_request_items")
          .select("id, product_id, product_name, product_slug, variant, unit, unit_price, approved_price, quantity, min_order_qty, image")
          .eq("quote_request_id", id)
          .order("created_at", { ascending: true }),
        supabase
          .from("quote_request_notes")
          .select("id, note, created_at")
          .eq("quote_request_id", id)
          .order("created_at", { ascending: true }),
        supabase
          .from("quote_request_status_history")
          .select("id, from_status, to_status, created_at")
          .eq("quote_request_id", id)
          .order("created_at", { ascending: true }),
      ]);

      const itemCount = (items.data ?? []).length;
      return {
        request: {
          id: request.id as string,
          reference: request.reference as string,
          full_name: request.full_name as string,
          phone: request.phone as string,
          email: (request.email as string) ?? null,
          location: (request.location as string) ?? "",
          instructions: (request.instructions as string) ?? null,
          status: request.status as QuoteStatus,
          assigned_to: (request.assigned_to as string) ?? null,
          accepted_at: (request.accepted_at as string) ?? null,
          created_at: request.created_at as string,
          item_count: itemCount,
        },
        items: (items.data ?? []) as AdminQuoteItem[],
        notes: (notes.data ?? []) as AdminQuoteNote[],
        history: (history.data ?? []) as AdminQuoteStatusChange[],
      };
    }, null);
  },
  ["quote-detail"],
  { revalidate: ADMIN_DYNAMIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getQuoteDetail(id: string): Promise<QuoteDetail | null> {
  return getQuoteDetailCached(id);
}

const getSettingsCached = unstable_cache(
  async (): Promise<SiteSettings> => {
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
  },
  ["admin-settings"],
  { revalidate: ADMIN_STATIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getSettings(): Promise<SiteSettings> {
  return getSettingsCached();
}

const getDashboardStatsCached = unstable_cache(
  async (): Promise<{
    products: number;
    newEnquiries: number;
    articles: number;
    lowStock: number;
    newQuotes: number;
  }> => {
    return safeQuery(
      async (supabase) => {
        const [products, enquiries, articles, lowStock, quotes] = await Promise.all([
          supabase.from("products").select("id", { count: "exact", head: true }),
          supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
          supabase.from("articles").select("id", { count: "exact", head: true }),
          supabase.from("products").select("id", { count: "exact", head: true }).lte("stock_quantity", 10),
          supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "NEW"),
        ]);
        return {
          products: products.count ?? 0,
          newEnquiries: enquiries.count ?? 0,
          articles: articles.count ?? 0,
          lowStock: lowStock.count ?? 0,
          newQuotes: quotes.count ?? 0,
        };
      },
      { products: 0, newEnquiries: 0, articles: 0, lowStock: 0, newQuotes: 0 },
    );
  },
  ["admin-dashboard-stats"],
  { revalidate: ADMIN_DYNAMIC_REVALIDATE, tags: [ADMIN_TAG] },
);

export async function getDashboardStats() {
  return getDashboardStatsCached();
}
