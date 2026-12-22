import { Suspense, lazy } from "react";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import type { GalleryImage } from "@/components/gallery-grid";

const GalleryGrid = lazy(() =>
  import("@/components/gallery-grid").then((mod) => ({ default: mod.GalleryGrid }))
);

export const metadata = {
  title: "Gallery",
  description: "Photos from the Reda Supplies nursery, our seedlings and the farms we serve across Kenya.",
};

const images: GalleryImage[] = [
  { src: "/hero.jpeg", alt: "Reda Supplies nursery front view", caption: "Makutano-Rukanga nursery" },
  { src: "/agrovet.jpeg", alt: "Healthy seedlings ready for sale", caption: "Hardened and ready to plant" },
  { src: "/agricultural-field.jpg", alt: "Agricultural field", caption: "Farmland we supply" },
  { src: "/sunny-meadow-landscape.jpg", alt: "Sunny meadow landscape", caption: "Open growing ground" },
  { src: "/top-header.jpeg", alt: "Tree seedlings in the nursery", caption: "Tree seedlings" },
];

function GallerySkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="aspect-square bg-muted rounded-xl" />
      ))}
    </div>
  );
}

export default function GalleryPage() {
  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-success">Gallery</p>
          <h1 className="text-fluid-section mt-1.5 font-bold tracking-tight">Life at Reda Supplies</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            A look at our nursery, the seedlings we raise and the farms we serve.
          </p>
        </div>
      </section>

      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ErrorBoundary fallback={<GallerySkeleton />}>
            <Suspense fallback={<GallerySkeleton />}>
              <GalleryGrid images={images} />
            </Suspense>
          </ErrorBoundary>
        </div>
      </section>
    </div>
  );
}