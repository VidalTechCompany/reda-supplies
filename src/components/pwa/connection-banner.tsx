"use client";

import { useEffect, useState } from "react";
import { CloudOff, RefreshCw, Wifi } from "lucide-react";
import { usePwa } from "./pwa-provider";

export function ConnectionBanner() {
  const { isOnline } = usePwa();
  const [showRestored, setShowRestored] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleOnline = () => {
      setShowRestored(true);
      timer = setTimeout(() => setShowRestored(false), 4000);
    };
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("online", handleOnline);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-reda-primary px-3 py-2 text-center text-xs font-medium text-reda-natural shadow-md pt-safe"
      >
        <CloudOff className="h-4 w-4 shrink-0" />
        <span>You are offline. Browse cached products, or retry when you have signal.</span>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 font-semibold"
        >
          <RefreshCw className="h-3 w-3" />
          Retry
        </button>
      </div>
    );
  }

  if (showRestored) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-reda-growth px-3 py-2 text-center text-xs font-medium text-white shadow-md pt-safe"
      >
        <Wifi className="h-4 w-4 shrink-0" />
        Back online — you can continue.
      </div>
    );
  }

  return null;
}