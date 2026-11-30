import Link from "next/link";
import Image from "next/image";
import { CloudOff, RefreshCw, Sprout, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT } from "@/lib/pwa/constants";

export const metadata = {
  title: "Offline",
  description: "You are offline. Browse previously viewed Reda Supplies content or reconnect.",
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-12 text-center">
      <Image
        src="/icons/icon-192.png"
        alt="Reda Supplies"
        width={72}
        height={72}
        className="h-[72px] w-[72px] rounded-2xl shadow-soft"
      />

      <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-reda-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-reda-primary">
        <CloudOff className="h-3.5 w-3.5" />
        Offline
      </span>

      <h1 className="text-fluid-section mt-4 font-bold tracking-tight">
        You are offline right now
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        Reda Supplies cannot reach the network at the moment. Any pages and product
        details you have already opened are still available below. Enquiries are never
        marked as sent while you are offline.
      </p>

      <div className="mt-7 flex w-full max-w-sm flex-col gap-3">
        <Button asChild size="lg" className="w-full">
          <Link href="/products">
            <Sprout className="mr-2 h-4 w-4" />
            Browse cached products
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full">
          <a href={`tel:${CONTACT.phonePrimary}`}>
            <Phone className="mr-2 h-4 w-4" />
            Call {CONTACT.phoneDisplay}
          </a>
        </Button>
        <Button asChild variant="ghost" size="lg" className="w-full">
          <Link href="/">
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry connection
          </Link>
        </Button>
      </div>

      <p className="mt-8 text-xs text-muted-foreground">
        Need help? Email{" "}
        <a href={`mailto:${CONTACT.email}`} className="font-medium text-reda-growth underline-offset-4 hover:underline">
          {CONTACT.email}
        </a>
      </p>
    </div>
  );
}