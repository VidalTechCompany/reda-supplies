import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Suspense, lazy } from "react";
import { Button } from "@/components/ui/button";
import { ProductGallery } from "@/components/product-gallery";
import { AddToCart } from "@/components/add-to-cart";
import { ContactForm } from "@/app/contact/form";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { formatKES } from "@/lib/data";
import { CONTACT, WHATSAPP_URL } from "@/lib/pwa/constants";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const ProductCard = lazy(() =>
  import("@/components/product-card").then((mod) => ({ default: mod.ProductCard }))
);

function ProductCardSkeleton() {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden border-border/60 bg-card animate-pulse">
      <div className="aspect-[4/3] bg-muted" />
      <div className="flex flex-1 flex-col p-3 sm:p-4 space-y-2">
        <div className="h-4 w-3/4 bg-muted rounded" />
        <div className="h-3 w-1/2 bg-muted rounded" />
        <div className="h-6 w-20 bg-muted rounded mt-auto" />
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription || product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      images: [{ url: product.image }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 3);
  const enquiryText = encodeURIComponent(
    `Hello Reda Supplies, I am interested in ${product.name} (${formatKES(product.price)}). Please share availability and delivery options.`,
  );

  return (
    <div className="flex flex-col flex-1">
      <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-success">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3 w-3" />
          </li>
          <li>
            <Link href="/products" className="hover:text-success">
              Products
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3 w-3" />
          </li>
          <li className="font-medium text-foreground">{product.name}</li>
        </ol>
      </nav>

      <section className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-success">
              {product.categoryLabel}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="price-wrapper">
                <span className="text-2xl font-bold">{formatKES(product.price)}</span>
                {product.oldPrice && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatKES(product.oldPrice)}
                  </span>
                )}
              </div>
              {product.inStock ? (
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-primary">
                  In stock
                </span>
              ) : (
                <span className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
                  Out of stock
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.shortDescription}</p>

            <AddToCart seedling={product} />

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button asChild variant="outline" size="lg" className="w-full">
                <a href={`tel:${CONTACT.phonePrimary}`}>
                  Call
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full">
                <a href={`${WHATSAPP_URL}?text=${enquiryText}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </Button>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-border/70 bg-card p-4 text-sm">
              {[
                ["Height", product.height],
                ["Pot size", product.potSize],
                ["Sunlight", product.sunlight],
                ["Watering", product.watering],
                ["Care level", product.careLevel],
                ["Availability", product.inStock ? `${product.stockQuantity} in stock` : "Out of stock"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-[0.1em] text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 font-medium capitalize">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 space-y-2 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                Nationwide delivery across all 47 counties
              </p>
              <p className="flex items-center gap-2">
                Disease-free and hardened before dispatch
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="section-heading text-xl font-bold">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </div>
          <div id="enquire" className="scroll-mt-24 lg:col-span-5">
            <ContactForm
              productName={product.name}
              title="Enquire about this product"
              description="Ask about availability, quantities and delivery to your location."
            />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-border/70 bg-gradient-earth py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="section-heading text-xl font-bold">You may also like</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {related.map((item) => (
                <ErrorBoundary key={item.id} fallback={<ProductCardSkeleton />}>
                  <Suspense fallback={<ProductCardSkeleton />}>
                    <ProductCard seedling={item} />
                  </Suspense>
                </ErrorBoundary>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}