"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const threshold = 300;

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(scrolled > threshold);
      setProgress(total > 0 ? Math.min(1, scrolled / total) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  const circumference = 2 * Math.PI * 18;
  const dash = circumference * progress;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="group fixed bottom-20 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-background/80 text-foreground shadow-lg backdrop-blur-md ring-1 ring-border transition-all duration-300 hover:bg-primary hover:text-primary-foreground hover:ring-primary md:bottom-6 md:right-6"
      aria-label="Scroll to top"
      title="Scroll to top"
    >
      <svg
        className="pointer-events-none absolute inset-0 h-11 w-11 -rotate-90"
        viewBox="0 0 40 40"
        aria-hidden="true"
      >
        <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="2"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          className="transition-[stroke-dasharray] duration-150"
        />
      </svg>
      <ArrowUp className="relative h-4 w-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
    </button>
  );
}

export default BackToTop;
