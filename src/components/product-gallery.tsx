"use client";

import { useState } from "react";
import Image from "next/image";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const gallery = images.length > 0 ? images : ["/agrovet.jpeg"];

  return (
    <div className="space-y-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/60 bg-accent">
        <Image
          src={gallery[active]}
          alt={`${name} — image ${active + 1}`}
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
          priority
        />
      </div>

      {gallery.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {gallery.map((image, index) => (
            <button
              key={image + index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1} of ${name}`}
              aria-current={index === active}
              className={
                index === active
                  ? "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 border-success"
                  : "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border"
              }
            >
              <Image src={image} alt="" fill sizes="64px" className="object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}