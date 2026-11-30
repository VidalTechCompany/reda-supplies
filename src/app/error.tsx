"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-reda-soft text-reda-primary">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <h1 className="text-fluid-section mt-5 font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The page could not be loaded. Your enquiry has not been submitted. Please try
        again, or contact us directly on{" "}
        <a href="tel:+254768341575" className="font-medium text-reda-growth">
          +254 768 341 575
        </a>
        .
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset} size="lg">
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}