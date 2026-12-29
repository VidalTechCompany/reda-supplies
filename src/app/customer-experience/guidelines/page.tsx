import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Customer Guidelines" };

export default async function GuidelinesPage() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("articles")
    .select("title, slug, excerpt, content")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) {
    return (
      <div className="space-y-4 p-4 md:p-6">
        <h1 className="text-2xl font-bold tracking-tight">Customer Guidelines</h1>
        <p className="text-sm text-muted-foreground">Guidelines are unavailable right now.</p>
      </div>
    );
  }

  const articles = data || [];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customer Guidelines</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Published guidelines and FAQs.
        </p>
      </div>
      {articles.length === 0 ? (
        <p className="text-sm text-muted-foreground">No published guidelines yet.</p>
      ) : (
        <ul className="space-y-2">
          {articles.map((article) => (
            <li key={article.slug} className="rounded-md border border-border bg-card p-3 text-sm">
              <p className="font-medium">{article.title}</p>
              {article.excerpt ? <p className="mt-1 text-xs text-muted-foreground">{article.excerpt}</p> : null}
              {article.content ? <p className="mt-1 text-xs text-muted-foreground">{article.content}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
