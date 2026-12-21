"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/footer";
import { BottomNav } from "@/components/pwa/bottom-nav";

export function PublicFooter() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <>
      {!isAdmin && <Footer />}
      {!isAdmin && (
        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
      )}
    </>
  );
}
