import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Our Team | REDA Seedlings Limited",
  description:
    "Meet the REDA Seedlings Limited team and sales representatives serving farmers across all 47 counties of Kenya.",
};

const leadership = [
  {
    name: "David Mwaniki",
    role: "Managing Director",
    bio: "Founded REDA Seedlings in 2024 with a single shade net and a belief that every Kenyan farm deserves access to clean, vigorous planting material.",
  },
  {
    name: "Frankline Munene",
    role: "Head of Nursery Operations",
    bio: "Runs day-to-day propagation, grafting and hardening, keeping our benches full and our plants uniform season after season.",
  },
  {
    name: "Nicholous Ogega",
    role: "Quality Assurance Lead",
    bio: "Inspects every lot for disease, vigour and true-to-type characteristics before a single seedling leaves the nursery.",
  },
  {
    name: "Daniel Otieno",
    role: "Agronomy & Technical Lead",
    bio: "Translates field experience into planting and care guidance, and supports farmers on soil, spacing and nutrition decisions.",
  },
];

const salesReps = [
  {
    name: "Micheal Maina",
    region: "Central Kenya",
    areas: "Kirinyaga",
    phone: "+254 768 341 575",
  },
  {
    name: "Alice Wawira",
    region: "Rift Valley",
    areas: "Uasin Gishu, Trans Nzoia, Baringo",
    phone: "+254 768 341 585",
  },
  {
    name: "Risper Thuo",
    region: "Western & Nyanza",
    areas: "Kakamega, Kisumu, Siaya",
    phone: "+254 768 341 575",
  },
  {
    name: "Elvis Kiragu",
    region: "Central & Eastern",
    areas: "Kiambu, Murang'a, Embu",
    phone: "+254 768 341 585",
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

export default function TeamPage() {
  return (
    <div className="flex flex-col flex-1">
      {/* ===== HERO ===== */}
      <section className="relative min-h-[420px] w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/agricultural-field.jpg"
            alt="Seedlings growing at the REDA nursery"
            fill
            sizes="100vw"
            className="object-cover object-center -z-10"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(153,49%,16%/0.85)] to-[hsl(153,49%,16%/0.45)] -z-10" />
          <div className="leaf-decoration leaf-top-left" aria-hidden="true" />
          <div className="leaf-decoration leaf-bottom-right" aria-hidden="true" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center justify-center h-full text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-6 animate-fade-in">
            <Badge
              variant="outline"
              className="text-white border-white/30 bg-transparent px-2 py-0.5"
            >
              Makutano, Kenya
            </Badge>
          </div>
          <h1 className="section-heading text-5xl font-bold text-white leading-tight sm:text-6xl mb-6 animate-fade-in fade-in-delay">
            Meet Our <span className="gradient-text">Team</span>
          </h1>
          <p className="text-lg text-white/90 max-w-2xl mx-auto animate-fade-in fade-in-delay-2">
            Growers, agronomists and sales representatives who get our seedlings
            from the bench to your farm.
          </p>
        </div>
      </section>

      {/* ===== LEADERSHIP ===== */}
      <section className="section-padding bg-gradient-earth">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 section-container">
          <div className="text-center mb-14">
            <h2 className="section-heading text-4xl font-bold text-dark-text mb-3 sm:text-5xl">
              Nursery leadership
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The people accountable for how every seedling is raised, checked
              and shipped.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leadership.map((person) => (
              <div
                key={person.name}
                className="stat-card p-8 rounded-2xl border border-border/50 dark:border-border/30 bg-gradient-card text-center hover-lift"
              >
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 font-serif text-xl font-semibold text-primary">
                  {initials(person.name)}
                </div>
                <h3 className="text-lg font-bold text-dark-text">{person.name}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  {person.role}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {person.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SALES REPS ===== */}
      <section className="section-padding bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 section-container">
          <div className="text-center mb-14">
            <h2 className="section-heading text-4xl font-bold text-dark-text mb-3 sm:text-5xl">
              Sales representatives
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Talk to the representative for your region for availability,
              bulk pricing and delivery scheduling.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {salesReps.map((rep) => (
              <div
                key={rep.name}
                className="stat-card flex flex-col gap-5 rounded-2xl border border-border/50 bg-gradient-card p-6 hover-lift dark:border-border/30 sm:flex-row sm:items-center sm:p-8"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 font-serif text-lg font-semibold text-primary">
                  {initials(rep.name)}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-dark-text">{rep.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                    {rep.region}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{rep.areas}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1 text-sm">
                  <a
                    href={`tel:${rep.phone.replace(/\s/g, "")}`}
                    className="font-medium text-dark-text transition-colors hover:text-primary"
                  >
                    {rep.phone}
                  </a>
                  <a
                    href="mailto:info@redasupplies.co.ke"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    info@redasupplies.co.ke
                  </a>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-10 text-center text-sm text-muted-foreground">
            Not sure who covers your area?{" "}
            <Link
              href="/contact"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Send us a message
            </Link>{" "}
            and we will route your enquiry.
          </p>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/sunny-meadow-landscape.jpg"
            alt="Sunny meadow"
            fill
            sizes="100vw"
            className="object-cover object-center -z-10 opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(153,49%,16%)] to-[hsl(141,51%,32%)] opacity-95" />
        </div>

        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 relative z-10 py-20 text-center">
          <h2 className="section-heading text-3xl font-bold text-white mb-4 sm:text-4xl">
            Want to represent REDA in your area?
          </h2>
          <p className="text-lg text-white/90 mb-8">
            We are always looking for driven stockists and field agents. Tell us
            about your county and the farmers you serve.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="btn-shine px-8 py-3 text-lg shadow-xl shadow-primary/30"
            >
              <Link href="/contact">Apply to join the team</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="px-8 py-3 text-lg text-white border-white/30 hover:bg-white/10 hover:border-white/50"
            >
              <Link href="/products">Browse seedlings</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}