import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, User } from "lucide-react";
import { getArticleBySlug, getRelatedArticles } from "@/lib/news";
import { ShareButtons } from "@/components/share-buttons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      publishedTime: article.publishedAt,
      images: [{ url: article.coverImage }],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const related = await getRelatedArticles(slug, 3);
  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://redasupplies.co.ke"}/news/${article.slug}`;

  return (
    <div className="flex flex-col flex-1">
      <div className="mx-auto w-full max-w-3xl px-4 pt-5 sm:px-6">
        <Link
          href="/news"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-reda-growth"
        >
          <ArrowLeft className="h-4 w-4" />
          All updates
        </Link>
      </div>

      <article className="mx-auto w-full max-w-3xl px-4 pb-10 sm:px-6">
        <h1 className="text-fluid-section mt-2 font-bold leading-tight tracking-tight">{article.title}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {new Date(article.publishedAt).toLocaleDateString("en-KE", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            {article.author}
          </span>
        </div>

        <div className="relative mt-5 h-56 overflow-hidden rounded-2xl sm:h-80">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
            priority
          />
        </div>

        {article.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-reda-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-reda-primary"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div
          className="prose-reda mt-6 text-[15px]"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        <div className="mt-8 border-t border-border/70 pt-5">
          <ShareButtons title={article.title} url={url} />
        </div>

        <div className="mt-8 rounded-2xl border border-border/70 bg-reda-soft p-5">
          <h2 className="section-heading text-lg font-bold text-reda-primary">Need seedlings for your farm?</h2>
          <p className="mt-1 text-sm text-reda-charcoal/80">
            Browse our catalogue or send us a quote request and we will help you plan.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-reda-primary px-4 text-sm font-semibold text-reda-natural"
            >
              Browse products
            </Link>
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-reda-primary/25 bg-background px-4 text-sm font-semibold text-reda-primary"
            >
              Request a quote
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-border/70 bg-gradient-earth py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="section-heading text-xl font-bold">More updates</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.slug}`}
                  className="group rounded-2xl border border-border/70 bg-card p-4"
                >
                  <p className="text-xs text-muted-foreground">
                    {new Date(item.publishedAt).toLocaleDateString("en-KE", { day: "numeric", month: "short" })}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold leading-snug group-hover:text-reda-growth">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}