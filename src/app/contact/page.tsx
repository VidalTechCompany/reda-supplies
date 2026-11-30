import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactForm } from "./form";
import { CONTACT, WHATSAPP_URL } from "@/lib/pwa/constants";

export const metadata = {
  title: "Contact",
  description:
    "Contact Reda Supplies on +254 768 341 575, WhatsApp or email for seedlings, bulk orders and agronomy support in Kenya.",
};

const channels = [
  {
    icon: Phone,
    title: "Call us",
    lines: [CONTACT.phoneDisplay, "+254 768 341 585"],
    href: `tel:${CONTACT.phonePrimary}`,
    action: "Call now",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp",
    lines: ["Chat with our sales team", "Fastest response during office hours"],
    href: `${WHATSAPP_URL}?text=${encodeURIComponent("Hello Reda Supplies, I would like to enquire about seedlings.")}`,
    action: "Open WhatsApp",
  },
  {
    icon: Mail,
    title: "Email us",
    lines: [CONTACT.email],
    href: `mailto:${CONTACT.email}`,
    action: "Send email",
  },
  {
    icon: MapPin,
    title: "Visit the nursery",
    lines: [CONTACT.location],
    href: "https://www.google.com/maps/search/?api=1&query=Makutano+Rukanga+Kenya",
    action: "Get directions",
  },
];

export default function ContactPage() {
  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-reda-growth">Contact</p>
          <h1 className="text-fluid-section mt-1.5 font-bold tracking-tight">Talk to our team</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Questions about varieties, availability, bulk pricing or delivery? Reach us on phone,
            WhatsApp or email — we reply within 24 hours.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((channel) => (
              <a
                key={channel.title}
                href={channel.href}
                target={channel.href.startsWith("http") ? "_blank" : undefined}
                rel={channel.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex flex-col rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-reda-growth/40"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-reda-soft text-reda-primary">
                  <channel.icon className="h-5 w-5" />
                </span>
                <p className="mt-3 font-semibold">{channel.title}</p>
                <div className="mt-1 flex-1 space-y-0.5 text-sm text-muted-foreground">
                  {channel.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <span className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-reda-growth">
                  {channel.action}
                </span>
              </a>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-border/70 bg-card p-5">
                <h2 className="section-heading text-xl font-bold">Opening hours</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Monday – Friday</span>
                    <span className="font-medium">7:00 AM – 6:00 PM</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Saturday</span>
                    <span className="font-medium">7:00 AM – 4:00 PM</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Sunday</span>
                    <span className="font-medium">Closed</span>
                  </li>
                </ul>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  All times are East Africa Time (UTC+3).
                </p>
              </div>

              <div className="rounded-2xl border border-border/70 bg-reda-soft p-5">
                <h2 className="section-heading text-xl font-bold text-reda-primary">Need a quote?</h2>
                <p className="mt-2 text-sm text-reda-charcoal/80">
                  For bulk orders and delivery scheduling, send us a quote request with your
                  varieties, quantities and county.
                </p>
                <Button asChild className="mt-3 w-full sm:w-auto">
                  <Link href="/quote">Request a quote</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}