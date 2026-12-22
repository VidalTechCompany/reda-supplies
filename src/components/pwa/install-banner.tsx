"use client";

import Image from "next/image";
import { Suspense, lazy } from "react";
import { X } from "lucide-react";
import { usePwa } from "./pwa-provider";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const InstallButton = lazy(() =>
  import("./install-button").then((mod) => ({ default: mod.InstallButton }))
);

function InstallButtonSkeleton() {
  return null;
}

export function InstallBanner() {
  const { isInstalled, installDismissed, canInstall, isIos, dismissInstall } = usePwa();

  if (isInstalled || installDismissed) return null;
  if (!canInstall && !isIos) return null;

  return (
    <div className="pointer-events-auto mx-3 mb-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lift backdrop-blur-md sm:mx-4 sm:p-4">
      <div className="flex items-start gap-3">
        <Image
          src="/icons/icon-192.png"
          alt="Reda Supplies app icon"
          width={48}
          height={48}
          className="h-12 w-12 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">Install the Reda Supplies app</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Faster access, offline browsing and updates from the nursery.
          </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <ErrorBoundary fallback={<InstallButtonSkeleton />}>
                  <Suspense fallback={<InstallButtonSkeleton />}>
                    <InstallButton size="sm" className="h-9" label="Install app" />
                  </Suspense>
                </ErrorBoundary>
            <button
              type="button"
              onClick={dismissInstall}
              className="touch-target inline-flex items-center rounded-md px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Not now
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissInstall}
          aria-label="Dismiss install prompt"
          className="touch-target -mr-1 -mt-1 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}