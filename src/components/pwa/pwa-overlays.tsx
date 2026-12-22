"use client";

import { Suspense, lazy } from "react";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { ConnectionBanner } from "./connection-banner";

const InstallBanner = lazy(() =>
  import("./install-banner").then((mod) => ({ default: mod.InstallBanner }))
);
const UpdateBanner = lazy(() =>
  import("./update-banner").then((mod) => ({ default: mod.UpdateBanner }))
);

function PwaOverlaySkeleton() {
  return null;
}

/**
 * Site-wide PWA overlays: connectivity state, service-worker update prompt
 * and the install call-to-action. Rendered once in the root layout.
 */
export function PwaOverlays() {
  return (
    <>
      <ConnectionBanner />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col justify-end pb-bottom-nav md:pb-4">
        <ErrorBoundary fallback={<PwaOverlaySkeleton />}>
          <Suspense fallback={<PwaOverlaySkeleton />}>
            <UpdateBanner />
          </Suspense>
        </ErrorBoundary>
        <ErrorBoundary fallback={<PwaOverlaySkeleton />}>
          <Suspense fallback={<PwaOverlaySkeleton />}>
            <InstallBanner />
          </Suspense>
        </ErrorBoundary>
      </div>
    </>
  );
}