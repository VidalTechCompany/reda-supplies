"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function PrintTrigger() {
  useEffect(() => {
    const timer = window.setTimeout(() => window.print(), 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="mb-4 flex justify-end print:hidden">
      <Button type="button" variant="outline" onClick={() => window.print()}>
        Print / Save as PDF
      </Button>
    </div>
  );
}