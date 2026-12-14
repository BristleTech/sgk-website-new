"use client";

/**
 * FEATURED SLIDER: the video and photo inside the featured township card.
 *
 * - Slides move from right to left.
 * - A video slide moves on when the video ends; a photo slide after a few seconds.
 * - The 5.5 MB video is only downloaded once the card scrolls into view.
 * - With "reduce motion" turned on, nothing plays by itself.
 */

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { FeaturedSlide } from "@/types/content";

/**
 * Featured township banner: slides move right to left. A video moves on when it ends,
 * an image after imageSecs. The video file is only fetched once the banner is on screen.
 */
export function FeaturedSlider({ name, slides, imageSecs }: { name: string; slides: FeaturedSlide[]; imageSecs: number }) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const reduced = usePrefersReducedMotion();

  const next = useCallback(() => setIndex((i) => (n > 1 ? (i + 1) % n : i)), [n]);

  // Start once the banner scrolls into view.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play the current video; set a timer for images or when playback is blocked.
  useEffect(() => {
    if (!visible || reduced) {
      videoRefs.current.forEach((v) => v?.pause());
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    videoRefs.current.forEach((v, j) => {
      if (!v) return;
      if (j !== index) return v.pause();
      v.currentTime = 0;
      v.play().catch(() => {
        timer = setTimeout(next, imageSecs * 1000);
      });
    });
    if (slides[index]?.kind === "image" && n > 1) timer = setTimeout(next, imageSecs * 1000);
    return () => clearTimeout(timer);
  }, [index, visible, reduced, slides, n, imageSecs, next]);

  return (
    <div
      ref={boxRef}
      aria-roledescription="carousel"
      aria-label={`${name} highlights`}
      className="relative aspect-video overflow-hidden bg-[#0d1a09] min-[760px]:aspect-auto min-[760px]:h-full min-[760px]:min-h-[320px]"
    >
      <div
        className="flex h-full transition-transform duration-[800ms] ease-[cubic-bezier(.45,.05,.2,1)]"
        style={{ transform: `translateX(${-100 * index}%)` }}
      >
        {slides.map((s, i) => (
          <div
            key={s.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${s.caption}`}
            aria-hidden={i !== index}
            className="relative h-full flex-[0_0_100%]"
          >
            {s.kind === "video" ? (
              <video
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                className="absolute inset-0 size-full object-cover"
                src={visible ? s.src : undefined}
                poster={s.poster}
                muted
                playsInline
                preload="none"
                aria-label={s.caption}
                onEnded={next}
              />
            ) : (
              <Image src={s.src} alt={s.caption} fill sizes="(min-width: 760px) 650px, 100vw" className="object-cover" />
            )}
          </div>
        ))}
      </div>
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-2.5 z-[2] flex justify-center gap-0.5">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className="grid size-7 place-items-center border-0 bg-transparent p-0"
            >
              <span
                className={cn(
                  "h-[9px] rounded-full shadow-[0_1px_3px_rgba(0,0,0,.4)] transition-[width,background-color] duration-[250ms]",
                  i === index ? "w-6 bg-gold-2" : "w-[9px] bg-white/60",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
