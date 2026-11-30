import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ClipboardList, Leaf, MapPinned, Sprout, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Agricultural Services",
  description:
    "Seedling supply, grafting, agronomy support, reforestation and landscaping services from Reda Supplies in Kenya.",
};

const services = [
  {
    icon: Sprout,
    title: "Seedling supply",
    description:
      "Grafted and indigenous tree, fruit and vegetable seedlings raised in our own nursery, hardened and ready for your site.",
  },
  {
    icon: BadgeCheck,
    title: "Grafting & propagation",
    description:
      "True-to-type grafting for avocado, mango, macadamia and citrus, with quality checks at every stage.",
  },
  {
    icon: ClipboardList,
    title: "Agronomy support",
    description:
      "Soil, spacing, nutrition and pest guidance from our technical team, tailored to your county and rainfall.",
  },
  {
    icon: MapPinned,
    title: "Reforestation planning",
    description:
      "Species selection and planting plans for farm forestry, windbreaks and community reforestation projects.",
  },
  {
    icon: Leaf,
    title: "Landscaping & hedges",
    description:
      "Indoor plants, hedges, flowers and ornamental trees for homes, institutions and commercial premises.",
  },
  {
    icon: Truck,
    title: "Nationwide delivery",
    description:
      "Careful packing and delivery to all 47 counties, timed around your planting season.",
  },
];

export default function ServicesPage() {
  return (
    <div className="flex flex-col flex-1">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/agricultural-field.jpg"
            alt="Field of seedlings"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-reda-primary/85" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-reda-accent">Services</p>
          <h1 className="text-fluid-section mt-1.5 max-w-2xl font-bold text-white">
            More than seedlings — support from nursery to farm
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/85">
            Our team works with smallholder farmers, institutions and landscapers across
            Kenya to make every planting season count.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="rounded-2xl border border-border/70 bg-card p-5 transition-colors hover:border-reda-growth/40"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-reda-soft text-reda-primary">
                  <service.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-3 text-lg font-semibold">{service.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-border/70 bg-reda-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="section-heading text-xl font-bold text-reda-primary">
                Not sure where to start?
              </h2>
              <p className="mt-1 text-sm text-reda-charcoal/80">
                Send us your location and what you want to grow. We will recommend varieties and a plan.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Button asChild className="w-full sm:w-auto">
                <Link href="/quote">Request a quote</Link>
              </Button>
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href="/contact">Talk to our team</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}