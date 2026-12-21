"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  ShieldCheck,
  Sprout,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
    image: "/hero-hass-avocado.jpg",
    category: "Grafted fruit trees",
    shortDesc: "Early bearing, high export yield",
    slug: "/products?category=avocado",
  },
  {
    name: "Apple Mango",
    image: "/hero-apple-mango.jpg",
    category: "Grafted fruit trees",
    shortDesc: "Sweet, fiberless, market favorite",
    slug: "/products?category=mango",
  },
  {
    name: "Macadamia 842",
    image: "/hero-macadamia.jpg",
    category: "Nut trees",
    shortDesc: "Thin shell, premium kernel recovery",
    slug: "/products?category=macadamia",
  },
  {
    name: "Eucalyptus Grandis",
    image: "/hero-eucalyptus.jpg",
    category: "Timber & reforestation",
    shortDesc: "Fast growth, straight uniform bole",
    slug: "/products?category=timber",
  },
  {
    name: "Tissue Culture Banana",
    image: "/hero-banana.jpg",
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
  { icon: ShieldCheck, label: "Disease-free certified" },
  { icon: MapPin, label: "Delivery to all 47 counties" },
  { icon: Users, label: "Agronomist support" },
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
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // selectedVariety follows manual override if set, otherwise follows the active slide
  const selectedVariety = manualVariety ?? HERO_SLIDES[activeSlide].varietyIndex;
  const activeVariety = VARIETIES[selectedVariety];

  // Auto-rotate slides every 4500ms, paused on hover
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setManualVariety(null);
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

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

  return (
    <section
      className="relative isolate flex min-h-[calc(100svh-4rem)] w-full overflow-hidden bg-reda-primary pt-24 lg:pt-28 pb-14 lg:pb-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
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
          className="object-cover object-center scale-[1.02]"
        />
        {/* Left-to-right gradient ensures white text stays crisp over busy signage */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/80 to-primary/45" />
        {/* Bottom fade for clean section transition */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-transparent to-primary/40" />
      </div>

      {/* Main Content Container */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Column: Badge, Auto-Swiping Headlines, CTAs, Trust Row */}
        <div className="lg:col-span-7">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-reda-accent/30 bg-reda-primary/60 px-3.5 py-1.5 text-xs font-medium tracking-wide text-reda-soft backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-reda-accent" aria-hidden="true" />
            Hardened for Kenyan soils &middot; All 47 counties
          </div>

          {/* Auto-Swiping Headline Block */}
          <div className="mt-5 min-h-[175px] overflow-hidden sm:min-h-[200px] lg:min-h-[225px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.45 }}
                className="flex flex-col gap-1"
              >
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.1]">
                  {HERO_SLIDES[activeSlide].line1}
                  <br />
                  <span className="text-reda-accent">{HERO_SLIDES[activeSlide].line2}</span>
                </h1>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-reda-soft/85 sm:text-lg">
                  {HERO_SLIDES[activeSlide].sub}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slide Indicator Dots */}
          <div
            className="mt-4 flex items-center gap-1.5"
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
                  "w-2 h-2 rounded-full bg-reda-soft/30 transition-all",
                  index === activeSlide && "w-8 bg-reda-accent"
                )}
              />
            ))}
          </div>

          {/* CTAs */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-xl bg-reda-accent px-7 font-semibold text-reda-primary shadow-lg shadow-reda-primary/30 transition-all hover:bg-reda-accent/90 hover:translate-y-[-1px]"
            >
              <Link href="/products" className="inline-flex items-center gap-2">
                Order seedlings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-reda-soft/25 bg-reda-soft/10 px-7 font-semibold text-reda-primary backdrop-blur-sm transition-all hover:bg-reda-soft/20 hover:text-reda-primary"
            >
              <Link href="/contact">Get a farm quote</Link>
            </Button>
          </div>

          {/* Trust Row */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-sm text-reda-soft/85">
            {TRUST_ITEMS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-reda-accent" aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Synced Variety Showcase Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/15 bg-reda-primary/60 p-4 shadow-2xl backdrop-blur-md sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-reda-soft/80">
                This season&apos;s varieties
              </p>
              <span className="text-xs text-reda-soft/60">
                {selectedVariety + 1} / {VARIETIES.length}
              </span>
            </div>

            {/* Active Variety Preview Card */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-reda-primary/80">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVariety.name}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="relative h-full w-full"
                >
                  {failedImages[activeVariety.image] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-reda-growth to-reda-primary text-reda-soft/70">
                      <Sprout className="h-10 w-10" />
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
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-reda-accent">
                      {activeVariety.category}
                    </p>
                    <div className="mt-0.5 flex items-end justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold text-white sm:text-xl">
                          {activeVariety.name}
                        </h2>
                        <p className="text-xs text-reda-soft/80 sm:text-sm">
                          {activeVariety.shortDesc}
                        </p>
                      </div>
                      <Link
                        href={activeVariety.slug}
                        className="shrink-0 rounded-full bg-reda-soft/15 p-2 text-reda-primary backdrop-blur-sm transition-colors hover:bg-reda-accent hover:text-reda-primary"
                        aria-label={`View ${activeVariety.name}`}
                      >
                        <ArrowRight className="h-4 w-4" />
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
                        ? "border-reda-accent bg-reda-accent/20 text-reda-primary"
                        : "border-reda-soft/15 bg-reda-soft/5 text-reda-soft/75 hover:border-reda-soft/30 hover:text-white"
                    )}
                  >
                    {variety.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <motion.div
        className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-reda-soft/60 sm:flex"
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.2em]">Explore</span>
        <ChevronDown className="h-4 w-4" />
      </motion.div>
    </section>
  );
}
