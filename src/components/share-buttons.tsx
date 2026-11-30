"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="mr-1.5 h-4 w-4" aria-hidden="true">
      <path d="M17.5 3h3.1l-6.8 7.8L21.8 21h-5.3l-4.1-5.5L7.6 21H4.5l6.9-7.9L3.4 3h5.4l3.8 5.1L17.5 3zm-1.1 16.1h1.7L8.5 4.8H6.7l9.7 14.3z" />
    </svg>
  );
}

export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Share</span>
      <Button asChild variant="outline" size="sm" className="h-10">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle className="mr-1.5 h-4 w-4" />
          WhatsApp
        </a>
      </Button>
      <Button asChild variant="outline" size="sm" className="h-10">
        <a
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <XIcon />
          X
        </a>
      </Button>
      <Button type="button" variant="outline" size="sm" className="h-10" onClick={copy}>
        {copied ? <Check className="mr-1.5 h-4 w-4" /> : <Link2 className="mr-1.5 h-4 w-4" />}
        {copied ? "Copied" : "Copy link"}
      </Button>
    </div>
  );
}