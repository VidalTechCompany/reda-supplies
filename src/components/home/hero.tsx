"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";

interface Variety {
  name: string;
  image: string;
  category: string;
  shortDesc: string;
  slug: string;
}

const VARIETIES: Variety[] = [
  {
    name: "Hass Avocado",
    image: "/hero-hass-avocado.svg",
    category: "Grafted fruit trees",
    shortDesc: "Early bearing, high export yield",
    slug: "/products?category=avocado",
  },
  {
    name: "Apple Mango",
    image: "/hero-apple-mango.svg",
    category: "Grafted fruit trees",
    shortDesc: "Sweet, fiberless, market favorite",
    slug: "/products?category=mango",
  },
  {
    name: "Macadamia 842",
    image: "/hero-macadamia.svg",
    category: "Nut trees",
    shortDesc: "Thin shell, premium kernel recovery",
    slug: "/products?category=macadamia",
  },
  {
    name: "Eucalyptus Grandis",
    image: "/hero-eucalyptus.svg",
    category: "Timber & reforestation",
    shortDesc: "Fast growth, straight uniform bole",
    slug: "/products?category=timber",
  },
  {
    name: "Tissue Culture Banana",
    image: "/hero-banana.svg",
    category: "Banana & plantain",
    shortDesc: "Disease-free, uniform bunches",
    slug: "/products?category=banana",
  },
];

interface HeroSlide {
  line1: string;
  line2: string;
  sub: string;
  varietyIndex: number;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    line1: "Seedlings poa.",
    line2: "Mavuno ni sure.",
    varietyIndex: 0,
    sub:
      "True-to-type grafted fruit, nut, and timber trees—hardened for Kenyan soils and delivered ready to plant across all 47 counties.",
  },
  {
    line1: "Panda legit.",
    line2: "Vuna bila stress.",
    varietyIndex: 4,
    sub:
      "Stop losing a whole season to weak, uncertified stock. Get disease-free seedlings raised by horticulturists with real agronomist backup.",
  },
  {
    line1: "Plant once.",
    line2: "Harvest for decades.",
    varietyIndex: 2,
    sub:
      "Early-bearing Hass avocado, Apple mango, Macadamia, and tissue culture bananas bred for strong roots and export-grade yields.",
  },
  {
    line1: "Strong roots.",
    line2: "Bigger harvests.",
    varietyIndex: 1,
    sub:
      "Healthy, field-ready seedlings dispatched straight from our Rukanga-Makutano nursery to your farm gate nationwide.",
  },
];

const TRUST_ITEMS = [
  "Disease-free certified",
  "Delivery to all 47 counties",
  "Agronomist support",
];

// Maps varietyIndex -> slideIndex for two-way sync on variety pill click
const VARIETY_TO_SLIDE: Record<number, number> = {
  0: 0, // Hass Avocado -> slide 0
  1: 3, // Apple Mango -> slide 3
  2: 2, // Macadamia 842 -> slide 2
  4: 1, // Tissue Culture Banana -> slide 1
};

export function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [manualVariety, setManualVariety] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // selectedVariety follows manual override if set, otherwise follows the active slide
  const selectedVariety = manualVariety ?? HERO_SLIDES[activeSlide].varietyIndex;
  const activeVariety = VARIETIES[selectedVariety];

  const handleSlideChange = (index: number) => {
    setManualVariety(null);
    setActiveSlide(index);
  };

  const handleVarietyChange = (index: number) => {
    setManualVariety(index);
    const slideIndex = VARIETY_TO_SLIDE[index];
    if (slideIndex !== undefined) {
      setActiveSlide(slideIndex);
    }
  };

  const handleImageError = (src: string) => {
    setFailedImages((prev) => ({ ...prev, [src]: true }));
  };

  useEffect(() => {
    const id = setInterval(() => {
      setManualVariety(null);
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      className="relative isolate flex min-h-[calc(100svh-4rem)] w-full overflow-hidden bg-reda-primary pt-20 lg:pt-24 pb-10 lg:pb-12"
    >
      {/* Background Image + High-Contrast Directional Scrim */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/hero.jpeg"
          alt="Seedlings growing at the Reda Supplies nursery"
          fill
          priority
          sizes="100vw"
          quality={85}
          className="object-cover object-center scale-[1.02] dark:brightness-75 dark:saturate-75"
        />
        {/* Left-to-right gradient ensures white text stays crisp over busy signage */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/80 to-primary/45 dark:bg-[linear-gradient(90deg,rgba(7,20,12,0.94)_0%,rgba(10,28,17,0.82)_55%,rgba(7,20,12,0.65)_100%)]" />
        {/* Bottom fade for clean section transition */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-transparent to-primary/40" />
      </div>

      {/* Main Content Container */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column: Badge, Headlines, CTAs, Trust Row */}
        <div className="lg:col-span-7">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-reda-accent/30 bg-reda-primary/60 px-3.5 py-1.5 text-xs font-medium tracking-wide text-reda-soft backdrop-blur-md dark:bg-emerald-950/80 dark:border-emerald-500/30 dark:text-emerald-200">
            Hardened for Kenyan soils &middot; All 47 counties
          </div>

          {/* Headline Block */}
          <div className="mt-4 min-h-[175px] overflow-hidden sm:min-h-[200px] lg:min-h-[225px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex flex-col gap-1"
              >
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.1]">
                  {HERO_SLIDES[activeSlide].line1}
                  <br />
                  <span className="text-reda-accent dark:text-lime-400">{HERO_SLIDES[activeSlide].line2}</span>
                </h1>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-reda-soft/85 sm:text-lg dark:text-zinc-200/90">
                  {HERO_SLIDES[activeSlide].sub}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slide Indicator Dots */}
          <div
            className="mt-3 flex items-center gap-1.5"
            role="tablist"
            aria-label="Headline slides"
          >
            {HERO_SLIDES.map((_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={index === activeSlide}
                onClick={() => handleSlideChange(index)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === activeSlide ? "w-6 bg-reda-accent" : "w-1.5 bg-reda-soft/30",
                )}
              />
            ))}
          </div>

          {/* CTAs */}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-xl bg-reda-accent px-7 font-semibold text-reda-primary shadow-lg shadow-reda-primary/30 transition-all hover:bg-reda-accent/90 hover:translate-y-[-1px] dark:bg-lime-400 dark:hover:bg-lime-300 dark:text-emerald-950"
            >
              <Link href={ROUTES.products}>Order seedlings</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-reda-soft/25 bg-reda-soft/10 px-7 font-semibold text-reda-primary backdrop-blur-sm transition-all hover:bg-reda-soft/20 hover:text-reda-primary dark:bg-white/5 dark:hover:bg-white/10 dark:border-white/25 dark:text-white"
            >
              <Link href={ROUTES.contact}>Get a farm quote</Link>
            </Button>
          </div>

          {/* Trust Row */}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/15 pt-4 text-sm text-reda-soft/85 dark:text-zinc-300">
            {TRUST_ITEMS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>

        {/* Right Column: Synced Variety Showcase Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/15 bg-reda-primary/60 p-3 shadow-2xl backdrop-blur-md sm:p-4 dark:bg-[#0c1d13]/85 dark:backdrop-blur-md dark:border dark:border-emerald-500/20">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-reda-soft/80 dark:text-zinc-300">
                This season&apos;s varieties
              </p>
              <span className="text-xs text-reda-soft/60 dark:text-zinc-300">
                {selectedVariety + 1} / {VARIETIES.length}
              </span>
            </div>

            {/* Active Variety Preview Card */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-reda-primary/80 dark:bg-[#08140d] dark:border dark:border-white/10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVariety.name}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative h-full w-full"
                >
                  {failedImages[activeVariety.image] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-reda-growth to-reda-primary text-reda-soft/70">
                      <span className="text-xs font-medium">{activeVariety.name}</span>
                    </div>
                  ) : (
                    <Image
                      src={activeVariety.image}
                      alt={activeVariety.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 420px"
                      quality={85}
                      className="object-cover"
                      onError={() => handleImageError(activeVariety.image)}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-reda-primary/90 via-reda-primary/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-reda-accent dark:text-lime-400">
                      {activeVariety.category}
                    </p>
                    <div className="mt-0.5 flex items-end justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold text-white sm:text-xl dark:text-white">
                          {activeVariety.name}
                        </h2>
                        <p className="text-xs text-reda-soft/80 sm:text-sm dark:text-zinc-300">
                          {activeVariety.shortDesc}
                        </p>
                      </div>
                      <Link
                        href={activeVariety.slug}
                        className="shrink-0 rounded-full bg-reda-soft/15 p-2 text-reda-primary backdrop-blur-sm transition-colors hover:bg-reda-accent hover:text-reda-primary dark:bg-white/10 dark:hover:bg-white/20 dark:border-white/20 dark:text-white"
                        aria-label={`View ${activeVariety.name}`}
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Compact Variety Selector Pills */}
            <div
              className="mt-3 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Select a featured seedling variety"
            >
              {VARIETIES.map((variety, index) => {
                const isActive = index === selectedVariety;
                return (
                  <button
                    key={variety.name}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleVarietyChange(index)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                      isActive
                        ? "border-reda-accent bg-reda-accent/20 text-reda-primary dark:bg-lime-400 dark:text-emerald-950 dark:border-lime-400"
                        : "border-reda-soft/15 bg-reda-soft/5 text-reda-soft/75 hover:border-reda-soft/30 hover:text-white dark:bg-white/5 dark:border-white/15 dark:text-zinc-200 dark:hover:border-lime-400/50",
                    )}
                  >
                    {variety.name}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
