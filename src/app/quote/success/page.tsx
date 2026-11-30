import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT, WHATSAPP_URL } from "@/lib/pwa/constants";

export const metadata: Metadata = {
  title: "Quotation received",
  robots: { index: false, follow: false },
};

export default async function QuoteSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  const reference = ref?.trim() || null;

  return (
    <div className="flex flex-1 flex-col">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6 sm:py-14 lg:px-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-reda-soft text-reda-growth">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="text-fluid-section mt-4 font-bold tracking-tight">Quotation request received</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Thank you. Our team will confirm availability, pricing and the best planting window for your area
            within 24 hours.
          </p>

          {reference && (
            <div className="mx-auto mt-6 inline-flex flex-col items-center rounded-2xl border border-border/70 bg-card px-6 py-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Your reference
              </span>
              <span className="mt-1 font-mono text-lg font-bold text-reda-primary">{reference}</span>
              <span className="mt-1 text-xs text-muted-foreground">Keep this number for any follow-up.</span>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="h-12 w-full sm:w-auto">
              <Link href="/products">Continue shopping</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 w-full border-reda-primary/25 sm:w-auto"
            >
              <a
                href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                  `Hello Reda Supplies, I just submitted quotation request ${reference ?? ""}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Chat on WhatsApp
              </a>
            </Button>
          </div>

          <p className="mt-5 text-xs text-muted-foreground">
            Need it sooner? Call{" "}
            <a href={`tel:${CONTACT.phonePrimary}`} className="font-semibold text-reda-growth">
              {CONTACT.phoneDisplay}
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}