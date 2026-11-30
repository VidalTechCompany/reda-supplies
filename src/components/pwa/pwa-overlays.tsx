"use client";

import { ConnectionBanner } from "./connection-banner";
import { InstallBanner } from "./install-banner";
import { UpdateBanner } from "./update-banner";

/**
 * Site-wide PWA overlays: connectivity state, service-worker update prompt
 * and the install call-to-action. Rendered once in the root layout.
 */
export function PwaOverlays() {
  return (
    <>
      <ConnectionBanner />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col justify-end pb-bottom-nav md:pb-4">
        <UpdateBanner />
        <InstallBanner />
      </div>
    </>
  );
}