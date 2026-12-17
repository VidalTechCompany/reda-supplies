import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { getCategorySummaries, getFeaturedProducts } from "@/lib/catalog";
import { getArticles } from "@/lib/news";
import { getSeedlingLots } from "@/lib/data";
import { CONTACT, WHATSAPP_URL } from "@/lib/pwa/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, categories, articles] = await Promise.all([
    getFeaturedProducts(4),
    getCategorySummaries(),
    getArticles(3),
  ]);
  const lots = getSeedlingLots().slice(0, 6);

  return (
    <div className="flex flex-col">
      {/* ===== HERO (portrait-first) ===== */}
      <section className="relative isolate flex min-h-[540px] items-end overflow-hidden sm:min-h-[600px] sm:items-center">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/hero.jpeg"
            alt="Seedlings growing at the Reda Supplies nursery"
            fill
            priority
            sizes="100vw"
            quality={85}
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-reda-primary/90 via-reda-primary/70 to-reda-primary/95 sm:from-reda-primary/85 sm:via-reda-primary/55 sm:to-reda-primary/85" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
              Nationwide delivery across Kenya
            </span>

            <h1 className="text-fluid-hero mt-4 font-bold text-white">
              Growing better farms.
              <br />
              <span className="text-primary">Building a greener future.</span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
              Quality grafted and indigenous seedlings, raised by horticulturists and
              delivered healthy to your farm, garden or project.
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Button asChild size="lg" className="h-12 w-full bg-primary text-primary hover:bg-primary/90 sm:w-auto">
                <Link href="/products">
                  Explore products
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 w-full border-white/40 bg-white/5 text-white hover:bg-white/15 hover:text-white sm:w-auto"
              >
                <Link href="/contact">Talk to our team</Link>
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/85">
              <span className="flex items-center gap-1.5">Disease-free seedlings</span>
              <span className="flex items-center gap-1.5">All 47 counties</span>
              <span className="flex items-center gap-1.5">Expert support</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== BRAND INTRODUCTION ===== */}
      <section className="border-b border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-sm leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Reda Supplies</span> is the trading name of
            Reda Seedlings Limited, a Kenyan nursery supplying farmers, gardeners, landscapers and
            institutions with healthy planting material and practical agronomy support.
          </p>
        </div>
      </section>

      {/* ===== SHOP BY CATEGORY ===== */}
      <section className="section-padding">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Categories</p>
              <h2 className="text-fluid-section mt-1 font-bold tracking-tight">Shop by category</h2>
            </div>
            <Link
              href="/products"
              className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-success sm:flex"
            >
              View all
              
            </Link>
          </div>

          <div className="snap-row no-scrollbar mt-5 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.value}
                href={`/products?category=${category.value}`}
                className="group flex min-w-[150px] snap-start items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 transition-colors hover:border-success/50 sm:min-w-0 sm:flex-col sm:items-start sm:p-4"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{category.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {category.count} product{category.count !== 1 ? "s" : ""}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="border-y border-border/70 bg-gradient-earth py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Featured</p>
              <h2 className="text-fluid-section mt-1 font-bold tracking-tight">This season&rsquo;s picks</h2>
            </div>
            <Link
              href="/products"
              className="flex shrink-0 items-center gap-1 text-sm font-semibold text-success"
            >
              View all
              
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} seedling={product} priority={index < 2} />
            ))}
          </div>
          {featured.length === 0 && (
            <p className="mt-6 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Featured products will appear here once the catalogue is published.
            </p>
          )}
        </div>
      </section>

      {/* ===== ABOUT + STRENGTHS ===== */}
      <section className="section-padding">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-8">
          <div className="relative h-64 overflow-hidden rounded-2xl border border-border/60 sm:h-80 lg:h-[420px]">
            <Image
              src="/top-header.jpeg"
              alt="Tree seedlings growing at the Reda Supplies nursery"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              quality={85}
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-reda-primary/95 to-transparent p-4">
              <p className="text-sm font-semibold text-white">Visit our nursery</p>
              <p className="text-xs text-white/80">{CONTACT.location}</p>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">About Reda</p>
            <h2 className="text-fluid-section mt-1 font-bold tracking-tight">
              A nursery built for Kenyan farms
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              We propagate, graft and harden every seedling in our own nursery, so what
              leaves our benches is uniform, vigorous and ready for your soil. Our team
              supports you long after the seedlings reach your farm.
            </p>

            <ul className="mt-5 space-y-4">
              {[
                {
                  title: "Quality guaranteed",
                  text: "Every lot is inspected for vigour, disease and true-to-type characteristics before dispatch.",
                },
                {
                  title: "Nationwide delivery",
                  text: "Carefully packed and delivered across all 47 counties, timed to your planting season.",
                },
                {
                  title: "Expert planting support",
                  text: "Care guides and agronomy advice for every variety, from planting to harvest.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Button asChild variant="outline" className="mt-5 w-full sm:w-auto">
              <Link href="/about">More about Reda</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===== SERVICES ===== */}
      <section className="border-y border-border/70 bg-card py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Services</p>
              <h2 className="text-fluid-section mt-1 font-bold tracking-tight">Beyond seedlings</h2>
            </div>
            <Link href="/services" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-success">
              All services
              
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {[
              { title: "Seedling supply", text: "Grafted and indigenous seedlings" },
              { title: "Grafting", text: "True-to-type propagation" },
              { title: "Agronomy support", text: "Soil, spacing and nutrition" },
              { title: "Reforestation", text: "Species and planting plans" },
            ].map((service) => (
              <div key={service.title} className="rounded-2xl border border-border/70 bg-background p-3.5">
                <p className="text-sm font-semibold">{service.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{service.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COLLECTION SCHEDULE ===== */}
      <section className="section-padding">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Nursery</p>
              <h2 className="text-fluid-section mt-1 font-bold tracking-tight">Collection schedule</h2>
            </div>
            <Link href="/contact" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-success">
              Ask us
              
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {lots.map((lot) => (
              <div key={lot.variety} className="rounded-2xl border border-border/70 bg-card p-3.5 text-center">
                <p className="text-sm font-semibold">{lot.variety}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lot.trays} tray{lot.trays !== 1 ? "s" : ""}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-success">
                  {lot.collectionDate ? `Collects ${lot.collectionDate}` : "Ready now"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== LATEST NEWS ===== */}
      <section className="border-y border-border/70 bg-gradient-earth py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Updates</p>
              <h2 className="text-fluid-section mt-1 font-bold tracking-tight">Latest from Reda</h2>
            </div>
            <Link href="/news" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-success">
              All updates
              
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/news/${article.slug}`}
                className="group overflow-hidden rounded-2xl border border-border/70 bg-card"
              >
                <div className="relative h-32">
                  <Image
                    src={article.coverImage}
                    alt={article.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    quality={80}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(article.publishedAt).toLocaleDateString("en-KE", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug group-hover:text-success">
                    {article.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
          {articles.length === 0 && (
            <p className="mt-5 rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
              No updates published yet.
            </p>
          )}
        </div>
      </section>

      {/* ===== GALLERY PREVIEW ===== */}
      <section className="section-padding">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Gallery</p>
              <h2 className="text-fluid-section mt-1 font-bold tracking-tight">From the nursery</h2>
            </div>
            <Link href="/gallery" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-success">
              Open gallery
              
            </Link>
          </div>

           <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { src: "/agrovet.jpeg", alt: "Seedlings ready for sale" },
              { src: "/agricultural-field.jpg", alt: "Agricultural field" },
              { src: "/top-header.jpeg", alt: "Tree seedlings" },
            ].map((image) => (
              <div key={image.src} className="relative aspect-square overflow-hidden rounded-xl">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 33vw, 33vw"
                  quality={80}
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CONTACT CTA ===== */}
      <section className="relative overflow-hidden bg-primary">
        <div className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6 sm:py-14 lg:px-8">
          <h2 className="text-fluid-section font-bold text-white">Ready to start growing?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/85">
            Tell us what you want to plant and where. We will confirm availability, pricing
            and the best planting window for your area.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="h-12 w-full bg-primary text-primary hover:bg-primary/90 sm:w-auto">
              <Link href="/quote">Request a quote</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 w-full border-white/40 bg-transparent text-white hover:bg-white/15 hover:text-white sm:w-auto"
            >
              <a href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hello Reda Supplies, I would like to enquire about seedlings.")}`} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp
              </a>
            </Button>
          </div>
          <p className="mt-5 text-xs text-white/70">
            Or call <a href={`tel:${CONTACT.phonePrimary}`} className="font-semibold text-white">{CONTACT.phoneDisplay}</a>
          </p>
        </div>
      </section>
    </div>
  );
}