"use client";

/**
 * HAPPY CUSTOMERS CAROUSEL: customer video cards that scroll sideways.
 * The arrows scroll by one screen width. A YouTube video only loads when its
 * play button is pressed (faster page, and no YouTube tracking before that).
 */

import Image from "next/image";
import { useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { initials, youTubeId } from "@/lib/format";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { Testimonial } from "@/types/content";

/** "Happy Customers": video cards that scroll sideways. A video only loads when its play button is pressed. */
export function TestimonialCarousel({ title, items }: { title: string; items: Testimonial[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();

  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="reveal grid gap-4">
      <SectionHeading
        id="testimonials-h"
        onDark
        aside={
          <div className="flex gap-2">
            <IconButton onDark aria-label="Previous customer video" onClick={() => scroll(-1)}>
              <span aria-hidden="true">←</span>
            </IconButton>
            <IconButton onDark aria-label="Next customer video" onClick={() => scroll(1)}>
              <span aria-hidden="true">→</span>
            </IconButton>
          </div>
        }
      >
        {title}
      </SectionHeading>
      <div
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label={title}
        className="grid snap-x snap-mandatory auto-cols-[min(86%,360px)] grid-flow-col items-stretch gap-3.5 overflow-x-auto pb-1.5 [scrollbar-color:rgba(255,255,255,.4)_transparent] [scrollbar-width:thin]"
      >
        {items.map((t) => {
          const id = youTubeId(t.videoUrl);
          return (
            <article
              key={t.name + t.place}
              className="grid h-full min-w-0 snap-start grid-rows-[auto_1fr_auto] gap-3 rounded-card border border-line bg-surface p-[18px] text-fg transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-lift"
            >
              <div className="relative aspect-video overflow-hidden rounded-[10px] bg-[linear-gradient(140deg,var(--brand),var(--brand-deep))]">
                {id && playing === id ? (
                  <iframe
                    className="absolute inset-0 size-full border-0"
                    src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                    title={`Video from ${t.name}`}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    disabled={!id}
                    onClick={() => id && setPlaying(id)}
                    aria-label={id ? `Play video from ${t.name}` : `Video from ${t.name} coming soon`}
                    className="group absolute inset-0 grid size-full place-items-center border-0 bg-transparent p-0 text-white disabled:cursor-default"
                  >
                    <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-[44px] font-bold tracking-[.04em] text-[#f2c14e]/35">
                      {initials(t.name)}
                    </span>
                    {t.poster && (
                      <Image
                        src={t.poster}
                        alt=""
                        fill
                        sizes="360px"
                        className="object-cover transition-transform duration-[400ms] group-hover:scale-[1.04]"
                      />
                    )}
                    {id ? (
                      <span
                        aria-hidden="true"
                        className="relative grid size-[62px] place-items-center rounded-full bg-gold pl-1 text-[22px] text-gold-ink shadow-[0_6px_18px_rgba(0,0,0,.35)] transition-[transform,background-color] duration-200 group-hover:scale-110 group-hover:bg-gold-2 group-active:scale-95"
                      >
                        ▶
                      </span>
                    ) : (
                      <span className="relative rounded-full bg-black/35 px-3 py-1.5 text-[13px] font-semibold leading-none">Video coming soon</span>
                    )}
                  </button>
                )}
              </div>
              <blockquote className="m-0 line-clamp-4 min-h-[calc(4*1.6em)] text-[15.5px]">“{t.text}”</blockquote>
              <p className="text-[13.5px] text-muted">
                <b className="text-fg">{t.name}</b> · {t.place}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
