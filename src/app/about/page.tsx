import Image from "next/image";
import Link from "next/link";
import { Leaf, Truck, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About | REDA Seedlings Limited",
  description: "Learn about REDA Seedlings Limited - quality tree and plant seedlings for Kenyan farmers.",
};

export default function AboutPage() {
  return (
    <div className="flex flex-col flex-1">
      {/* ===== ABOUT HERO ===== */}
      <section className="relative min-h-[500px] w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/top-header.jpeg"
            alt="REDA Seedlings nursery"
            fill
            sizes="100vw"
            className="object-cover object-center -z-10"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(153,49%,16%/0.75)] to-[hsl(153,49%,16%/0.35)] -z-10" />
          <div className="leaf-decoration leaf-top-left" aria-hidden="true" />
          <div className="leaf-decoration leaf-bottom-right" aria-hidden="true" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center justify-center h-full text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-6 animate-fade-in">
            <Badge variant="outline" className="text-white border-white/30 bg-transparent px-2 py-0.5">
              Established 2024
            </Badge>
          </div>
          <h1 className="section-heading text-5xl font-bold text-white leading-tight sm:text-6xl mb-6 animate-fade-in fade-in-delay">
            About REDA<br />
            <span className="gradient-text">Seedlings</span>
          </h1>
          <p className="text-lg text-white/90 max-w-2xl mx-auto animate-fade-in fade-in-delay-2">
            Growing healthy seedlings for a greener Kenya — one farm at a time.
          </p>
        </div>
      </section>

      {/* ===== STORY ===== */}
      <section className="section-padding bg-gradient-earth">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 section-container">
          <div className="lg:grid-cols-2 lg:items-center lg:gap-16 grid gap-12">
            <div className="space-y-8">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-accent rounded-2xl blur opacity-30" />
                <div className="relative h-[400px] rounded-2xl overflow-hidden border border-border/50 dark:border-border/30 shadow-leaf">
                  <Image
                    src="/agrovet.jpeg"
                    alt="REDA Seedlings nursery interior"
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover object-center hover-scale"
                    priority
                  />
                </div>
              </div>
              <div className="pt-4">
                <Badge variant="outline" className="mr-2">
                  Family-owned nursery
                </Badge>
                <Badge variant="secondary">
                  Certified disease-free
                </Badge>
                <Link
                  href="/team"
                  className="ml-1 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Meet the team
                </Link>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h2 className="section-heading text-4xl font-bold text-dark-text mb-4 sm:text-5xl">
                  Our Story
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  REDA Seedlings Limited is a leading tree and plant nursery
                  based in Nakuru, Kenya. We&rsquo;re dedicated to supplying
                  high-quality, disease-free seedlings to farmers, gardeners,
                  landscapers, and institutions nationwide.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-dark-text">Grafted for early fruiting</h3>
                    <p className="text-muted-foreground text-sm">
                      Fruit seedlings grafted to bear fruit sooner with higher
                      yields, ideal for smallholder and commercial farming.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-dark-text">Nationwide delivery</h3>
                    <p className="text-muted-foreground text-sm">
                      Seedlings delivered to your doorstep across all 47
                      counties of Kenya, packaged to arrive healthy.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-dark-text">Expert planting support</h3>
                    <p className="text-muted-foreground text-sm">
                      Care guides and agronomy advice for every variety we sell,
                      so your plants thrive from day one.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="section-padding bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 section-container">
          <div className="text-center mb-16">
            <h2 className="section-heading text-4xl font-bold text-dark-text mb-3 sm:text-5xl">
              By the numbers
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our commitment to quality, measured in results.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
{[
              { num: "24h", label: "Expert support response" },
              { num: "47", label: "Counties served" },
              { num: "50+", label: "Varieties available" },
              { num: "10k+", label: "Seedlings supplied yearly" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="stat-card p-8 rounded-2xl border border-border/50 dark:border-border/30 bg-gradient-card text-center hover-lift"
              >
                <span className="text-3xl font-bold text-dark-text display-font">{stat.num}</span>
                <p className="mt-3 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/sunny-meadow-landscape.jpg"
            alt="Sunny meadow"
            fill
            className="object-cover object-center -z-10 opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(153,49%,16%)] to-[hsl(141,51%,32%)] opacity-95" />
        </div>

        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 relative z-10 py-20 text-center">
          <h2 className="section-heading text-3xl font-bold text-white mb-4 sm:text-4xl">
            Join our growing community
          </h2>
          <p className="text-lg text-white/90 mb-8">
            Planning a planting project? Tell us your location and what you want to grow,
            and our team will recommend varieties and a planting plan.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              asChild
              size="lg"
              className="h-12 bg-reda-accent text-reda-primary hover:bg-reda-accent/90"
            >
              <Link href="/quote">Request a quote</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-white/40 bg-transparent text-white hover:bg-white/15 hover:text-white"
            >
              <Link href="/contact">Talk to our team</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
