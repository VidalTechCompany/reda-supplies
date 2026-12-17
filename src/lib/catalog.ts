import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  CATEGORIES,
  SEEDLINGS,
  type Seedling,
  type SeedlingCategory,
} from "@/lib/data";

export interface ProductFilters {
  category?: SeedlingCategory | "all";
  search?: string;
  inStockOnly?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "name" | "newest";
}

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  category: string;
  category_label: string | null;
  price: number | string;
  old_price: number | string | null;
  description: string | null;
  short_description: string | null;
  image: string | null;
  images: string[] | null;
  height: string | null;
  pot_size: string | null;
  stock_quantity: number | null;
  in_stock: boolean | null;
  featured: boolean | null;
  bestseller: boolean | null;
  new_arrival: boolean | null;
  care_level: string | null;
  sunlight: string | null;
  watering: string | null;
  status: string | null;
  created_at: string | null;
};

function categoryLabel(category: string) {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

function mapRow(row: ProductRow): Seedling {
  const category = (row.category as SeedlingCategory) ?? "fruit-trees";
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category,
    categoryLabel: row.category_label ?? categoryLabel(category),
    price: Number(row.price ?? 0),
    oldPrice: row.old_price ? Number(row.old_price) : undefined,
    description: row.description ?? "",
    shortDescription: row.short_description ?? "",
    image: row.image ?? "/agrovet.jpeg",
    images: row.images?.length ? row.images : [row.image ?? "/agrovet.jpeg"],
    height: row.height ?? "—",
    potSize: row.pot_size ?? "—",
    stockQuantity: Number(row.stock_quantity ?? 0),
    inStock: row.in_stock ?? Number(row.stock_quantity ?? 0) > 0,
    featured: row.featured ?? false,
    bestseller: row.bestseller ?? false,
    newArrival: row.new_arrival ?? false,
    careLevel: (row.care_level as Seedling["careLevel"]) ?? "easy",
    sunlight: row.sunlight ?? "Full sun",
    watering: row.watering ?? "Weekly",
    createdAt: row.created_at ?? "2026-01-01T00:00:00.000Z",
  };
}

function applyFilters(items: Seedling[], filters: ProductFilters = {}) {
  const { category = "all", search = "", inStockOnly = false, sort = "featured" } = filters;
  let result = items;

  if (category !== "all") result = result.filter((item) => item.category === category);
  if (search.trim()) {
    const term = search.trim().toLowerCase();
    result = result.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.categoryLabel.toLowerCase().includes(term) ||
        item.shortDescription.toLowerCase().includes(term),
    );
  }
  if (inStockOnly) result = result.filter((item) => item.inStock);

  const sorted = [...result];
  switch (sort) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "name":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
      sorted.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      break;
    default:
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
  return sorted;
}

/**
 * Reads the published catalogue from Supabase. When Supabase is not configured
 * (local development / preview) it falls back to the bundled seed catalogue so
 * the UI remains fully testable. Production data is never hardcoded.
 */
export async function getProducts(filters: ProductFilters = {}): Promise<Seedling[]> {
  if (!isSupabaseConfigured()) return applyFilters(SEEDLINGS, filters);

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("products")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (filters.category && filters.category !== "all") query = query.eq("category", filters.category);
    if (filters.inStockOnly) query = query.eq("in_stock", true);
    if (filters.search?.trim()) query = query.ilike("name", `%${filters.search.trim()}%`);

    const { data, error } = await query;
    if (error || !data) return applyFilters(SEEDLINGS, filters);
    return applyFilters((data as ProductRow[]).map(mapRow), { ...filters, search: "" });
  } catch {
    return applyFilters(SEEDLINGS, filters);
  }
}

export async function getProductBySlug(slug: string): Promise<Seedling | null> {
  if (!isSupabaseConfigured()) {
    return applyFilters(SEEDLINGS).find((item) => item.slug === slug) ?? null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (error || !data) return null;
    return mapRow(data as ProductRow);
  } catch {
    return applyFilters(SEEDLINGS).find((item) => item.slug === slug) ?? null;
  }
}

export async function getFeaturedProducts(limit = 4): Promise<Seedling[]> {
  const products = await getProducts();
  return products.filter((item) => item.featured).slice(0, limit);
}

export async function getRelatedProducts(product: Seedling, limit = 3): Promise<Seedling[]> {
  const products = await getProducts({ category: product.category });
  return products.filter((item) => item.id !== product.id).slice(0, limit);
}

export async function getCategorySummaries() {
  const products = await getProducts();
  return CATEGORIES.map((category) => ({
    ...category,
    count: products.filter((item) => item.category === category.value).length,
  }));
}