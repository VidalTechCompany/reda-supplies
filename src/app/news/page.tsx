import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { getArticles } from "@/lib/news";

export const metadata = {
  title: "News & Updates",
  description:
    "News, planting advice and nursery updates from Reda Supplies — quality seedlings for Kenyan farmers.",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function NewsPage() {
  const articles = await getArticles(12);
  const [lead, ...rest] = articles;

  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-reda-growth">Updates</p>
          <h1 className="text-fluid-section mt-1.5 font-bold tracking-tight">News from the nursery</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Planting advice, new varieties and company announcements from the Reda Supplies team.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {articles.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No updates have been published yet. Please check back soon.
            </p>
          ) : (
            <div className="space-y-8">
              {lead && (
                <Link
                  href={`/news/${lead.slug}`}
                  className="group grid overflow-hidden rounded-2xl border border-border/70 bg-card md:grid-cols-2"
                >
                  <div className="relative h-56 md:h-full md:min-h-[280px]">
                    <Image
                      src={lead.coverImage}
                      alt={lead.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      priority
                    />
                  </div>
                  <div className="flex flex-col justify-center p-5 sm:p-7">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDate(lead.publishedAt)}
                    </p>
                    <h2 className="section-heading mt-2 text-2xl font-bold leading-tight sm:text-3xl">
                      {lead.title}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">{lead.excerpt}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-reda-growth">
                      Read article
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              )}

              {rest.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((article) => (
                    <Link
                      key={article.id}
                      href={`/news/${article.slug}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card"
                    >
                      <div className="relative h-40">
                        <Image
                          src={article.coverImage}
                          alt={article.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-xs text-muted-foreground">{formatDate(article.publishedAt)}</p>
                        <h3 className="mt-1.5 text-base font-semibold leading-snug">{article.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
                        <span className="mt-auto pt-3 text-xs font-semibold uppercase tracking-[0.12em] text-reda-growth">
                          Read more
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}