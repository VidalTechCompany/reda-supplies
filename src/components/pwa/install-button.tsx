"use client";

import { useState } from "react";
import { Download, Share, Plus, CheckCircle2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePwa } from "./pwa-provider";

export function InstallButton({
  size = "default",
  variant = "default",
  className,
  label = "Install Reda Supplies App",
}: {
  size?: "default" | "sm" | "lg";
  variant?: "default" | "outline" | "secondary";
  className?: string;
  label?: string;
}) {
  const { canInstall, isIos, isInstalled, promptInstall } = usePwa();
  const [showGuide, setShowGuide] = useState(false);
  const [busy, setBusy] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-2 text-sm font-medium text-reda-growth">
        <CheckCircle2 className="h-4 w-4" />
        App installed
      </span>
    );
  }

  const handleClick = async () => {
    if (canInstall) {
      setBusy(true);
      await promptInstall();
      setBusy(false);
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <Button
        type="button"
        size={size}
        variant={variant}
        onClick={handleClick}
        disabled={busy}
        className={className}
        aria-label={label}
      >
        <Download className="h-4 w-4" />
        <span className="ml-2">{busy ? "Installing…" : label}</span>
      </Button>

      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Smartphone className="h-5 w-5 text-reda-growth" />
              Install Reda Supplies
            </DialogTitle>
            <DialogDescription>
              Add Reda Supplies to your home screen for an app-like experience.
            </DialogDescription>
          </DialogHeader>

          {isIos ? (
            <ol className="space-y-3 text-sm text-foreground">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
                  1
                </span>
                <span>
                  Open this page in <strong>Safari</strong> on your iPhone or iPad.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
                  2
                </span>
                <span className="flex items-center gap-1.5">
                  Tap the <Share className="h-4 w-4" /> <strong>Share</strong> button in the toolbar.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
                  3
                </span>
                <span className="flex items-center gap-1.5">
                  Choose <Plus className="h-4 w-4" /> <strong>Add to Home Screen</strong>, then tap Add.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="space-y-3 text-sm text-foreground">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
                  1
                </span>
                <span>
                  Open your browser menu (the <strong>three dots</strong> in the top-right corner).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
                  2
                </span>
                <span>
                  Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-reda-soft text-xs font-bold text-reda-primary">
                  3
                </span>
                <span>Confirm the installation and launch Reda Supplies from your home screen.</span>
              </li>
            </ol>
          )}

          <p className="rounded-lg bg-reda-soft px-3 py-2 text-xs text-reda-charcoal">
            Installation needs a secure (HTTPS) connection. On iPhone, use Safari; on Android, use Chrome or Edge.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}