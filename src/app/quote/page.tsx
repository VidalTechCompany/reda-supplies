import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { QuoteForm } from "./form";

export const metadata = {
  title: "Request a Quote",
  description:
    "Request a quote for tree, fruit and vegetable seedlings from Reda Supplies. Bulk pricing and nationwide delivery across Kenya.",
};

const steps = [
  "Tell us the varieties and quantities you need.",
  "We confirm availability and send pricing within 24 hours.",
  "Arrange collection at the nursery or nationwide delivery.",
];

export default function QuotePage() {
  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-reda-growth">Request a quote</p>
          <h1 className="text-fluid-section mt-1.5 font-bold tracking-tight">Bulk orders &amp; projects</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Planning a farm, a reforestation project or a landscaping job? Send us your
            requirements and we will build a quote around your site and season.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-border/70 bg-card p-5">
              <h2 className="section-heading text-xl font-bold">How it works</h2>
              <ol className="mt-4 space-y-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
                      {index + 1}
                    </span>
                    <span className="text-muted-foreground">{step}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-5 space-y-2 border-t border-border/70 pt-4 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-reda-growth" />
                  Nationwide delivery across all 47 counties
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-reda-growth" />
                  Disease-free, hardened seedlings
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-reda-growth" />
                  Agronomy support after purchase
                </p>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Prefer to talk?{" "}
                <Link href="/contact" className="font-medium text-reda-growth underline-offset-4 hover:underline">
                  Contact our team
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <Suspense fallback={null}>
              <QuoteForm />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}