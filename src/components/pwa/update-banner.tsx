"use client";

import { RefreshCw, Sparkles } from "lucide-react";
import { usePwa } from "./pwa-provider";

export function UpdateBanner() {
  const { updateAvailable, applyUpdate } = usePwa();
  if (!updateAvailable) return null;

  return (
    <div className="pointer-events-auto mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-reda-accent/40 bg-reda-soft px-3 py-2.5 shadow-lift sm:mx-4">
      <Sparkles className="h-5 w-5 shrink-0 text-reda-growth" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-tight">A new version is ready</p>
        <p className="text-xs text-muted-foreground">Refresh to get the latest Reda Supplies app.</p>
      </div>
      <button
        type="button"
        onClick={applyUpdate}
        className="touch-target inline-flex shrink-0 items-center gap-1.5 rounded-full bg-reda-primary px-3 py-1.5 text-xs font-semibold text-reda-natural"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Refresh
      </button>
    </div>
  );
}