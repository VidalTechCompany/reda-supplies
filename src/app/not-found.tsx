import Link from "next/link";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-reda-soft text-reda-primary">
        <Sprout className="h-7 w-7" />
      </span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-reda-growth">404</p>
      <h1 className="text-fluid-section mt-2 font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The page you are looking for may have moved. Browse our seedlings or get in
        touch and we will point you in the right direction.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/products">Browse products</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/contact">Contact us</Link>
        </Button>
      </div>
    </div>
  );
}