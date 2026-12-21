import { unstable_cache } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/catalog";
import { SEED_ARTICLES, type Article } from "@/lib/news-data";

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  author: string | null;
  published_at: string | null;
  status: string | null;
  tags: string[] | null;
};

const ARTICLE_TAG = "articles";
const ARTICLE_REVALIDATE = 3600;

function mapRow(row: ArticleRow): Article {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt ?? "",
    content: row.content ?? "",
    coverImage: row.cover_image ?? "/agricultural-field.jpg",
    author: row.author ?? "Reda Supplies",
    publishedAt: row.published_at ?? "2026-01-01T00:00:00.000Z",
    status: row.status === "draft" ? "draft" : "published",
    tags: row.tags ?? [],
  };
}

const getArticlesCached = unstable_cache(
  async (limit = 12): Promise<Article[]> => {
    if (!isSupabaseConfigured()) return SEED_ARTICLES.slice(0, limit);
    try {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(limit);
      if (error || !data) return SEED_ARTICLES.slice(0, limit);
      return (data as ArticleRow[]).map(mapRow);
    } catch {
      return SEED_ARTICLES.slice(0, limit);
    }
  },
  ["articles"],
  { revalidate: ARTICLE_REVALIDATE, tags: [ARTICLE_TAG] },
);

export async function getArticles(limit = 12): Promise<Article[]> {
  return getArticlesCached(limit);
}

const getArticleBySlugCached = unstable_cache(
  async (slug: string): Promise<Article | null> => {
    if (!isSupabaseConfigured()) {
      return SEED_ARTICLES.find((article) => article.slug === slug) ?? null;
    }
    try {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error || !data) return null;
      return mapRow(data as ArticleRow);
    } catch {
      return SEED_ARTICLES.find((article) => article.slug === slug) ?? null;
    }
  },
  ["article"],
  { revalidate: ARTICLE_REVALIDATE, tags: [ARTICLE_TAG] },
);

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  return getArticleBySlugCached(slug);
}

const getRelatedArticlesCached = unstable_cache(
  async (slug: string, limit = 3): Promise<Article[]> => {
    const articles = await getArticles(limit + 1);
    return articles.filter((article) => article.slug !== slug).slice(0, limit);
  },
  ["related-articles"],
  { revalidate: ARTICLE_REVALIDATE, tags: [ARTICLE_TAG] },
);

export async function getRelatedArticles(slug: string, limit = 3): Promise<Article[]> {
  return getRelatedArticlesCached(slug, limit);
}
