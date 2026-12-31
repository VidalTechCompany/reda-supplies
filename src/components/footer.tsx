"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail } from "lucide-react";
import { CONTACT } from "@/lib/pwa/constants";
import { ROUTES } from "@/lib/routes";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M13.5 21v-7.2h2.4l.4-2.9h-2.8V9.1c0-.8.2-1.4 1.4-1.4h1.5V5.1c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8.1v2.9h2.4V21h3z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const columns = [
  {
    heading: "Shop",
    links: [
      { name: "All seedlings", href: "/products" },
      { name: "Fruit trees", href: "/products?category=fruit-trees" },
      { name: "Indigenous trees", href: "/products?category=indigenous-trees" },
      { name: "Vegetable seedlings", href: "/products?category=vegetable-seedlings" },
      { name: "Request a quote", href: "/quote" },
    ],
  },
  {
    heading: "Company",
    links: [
      { name: "About Reda", href: "/about" },
      { name: "Our team", href: "/team" },
      { name: "Agricultural services", href: "/services" },
      { name: "News & updates", href: "/news" },
      { name: "Gallery", href: "/gallery" },
    ],
  },
{
      heading: "Support",
      links: [
        { name: "Contact us", href: "/contact" },
        { name: "Customer Experience", href: "/customer-experience" },
        { name: "Care guides", href: "/services" },
        { name: "Delivery & returns", href: "/legal#delivery" },
        { name: "Privacy policy", href: "/legal#privacy" },
        { name: "Terms of service", href: "/legal#terms" },
        { name: "Staff login", href: "/admin/login" },
      ],
    },
];

export function Footer() {
  const year = 2026;

  return (
    <footer className="relative overflow-hidden border-t border-border/70 bg-background pb-bottom-nav md:pb-0">
      <div
        className="h-[3px] w-full"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--reda-primary), var(--reda-accent), var(--reda-growth))",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 py-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 space-y-4 lg:col-span-1">
            <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Reda Supplies home">
              <Image
                src="/reda logo.png"
                alt="Reda Supplies logo"
                className="h-10 w-auto transition-transform duration-500 group-hover:scale-105"
                width={611}
                height={408}
              />
              <span className="flex flex-col leading-none">
                <span className="brand-serif text-xl font-bold tracking-tight text-foreground">REDA</span>
                <span className="brand-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-success">
                  Supplies
                </span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Growing better farms. Building a greener future. Quality tree, fruit and
              vegetable seedlings delivered nationwide across Kenya.
            </p>

            <div className="flex gap-2">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="touch-target flex items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-success/50 hover:text-success"
              >
                <FacebookIcon />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="touch-target flex items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-success/50 hover:text-success"
              >
                <InstagramIcon />
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                aria-label="Email Reda Supplies"
                className="touch-target flex items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-success/50 hover:text-success"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.heading}>
              <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
                <span className="h-px w-4 bg-success" />
                {column.heading}
              </h3>
              <ul className="space-y-1">
                {column.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="touch-target flex min-h-[44px] items-center text-sm text-muted-foreground transition-colors hover:text-success"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="grid gap-4 border-t border-border/70 py-4 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <span className="touch-target flex min-h-[44px] items-center">{CONTACT.location}</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <span className="flex flex-col">
              <a href={`tel:${CONTACT.phonePrimary}`} className="touch-target flex min-h-[44px] items-center hover:text-success">
                {CONTACT.phoneDisplay}
              </a>
              <a href={`tel:${CONTACT.phoneSecondary}`} className="touch-target flex min-h-[44px] items-center hover:text-success">
                {CONTACT.phoneSecondary.replace(/(\d{4})(\d{3})(\d{3})/, "+$1 $2 $3")}
              </a>
            </span>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <a href={`mailto:${CONTACT.email}`} className="touch-target flex min-h-[44px] items-center hover:text-success">
              {CONTACT.email}
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-border/70 py-3 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p className="touch-target flex min-h-[44px] items-center justify-center">
            Â© {year} Reda Seedlings Limited. All rights reserved.
            <span className="mx-2 hidden text-border sm:inline">|</span>
            <span className="block sm:inline">Trading as Reda Supplies.</span>
          </p>
          <p className="text-xs text-muted-foreground">Developed by VidalTechCompany | Support: <a href="mailto:austinvidali@gmail.com" className="hover:text-success">austinvidali@gmail.com</a></p>
          <div className="flex gap-4">
            <Link href={ROUTES.legalPrivacy} className="touch-target flex min-h-[44px] items-center hover:text-success">
              Privacy
            </Link>
            <Link href={ROUTES.legalTerms} className="touch-target flex min-h-[44px] items-center hover:text-success">
              Terms
            </Link>
            <Link href={ROUTES.adminLogin} className="touch-target flex min-h-[44px] items-center hover:text-success">
              Staff login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
