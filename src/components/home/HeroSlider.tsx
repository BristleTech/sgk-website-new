"use client";

/**
 * HERO SLIDER: the big photo banner at the top of the home page.
 *
 * Client Component because it changes over time and reacts to the visitor.
 *
 * How it works:
 *   - All slides are stacked on top of each other; only the current one is
 *     visible, and slides fade into each other.
 *   - It moves to the next slide every few seconds (heroIntervalSecs in
 *     src/data/home.ts), but pauses while the mouse or keyboard focus is on
 *     it, and does not move at all for visitors who turned on "reduce motion".
 *   - Visitors can use the arrows, the dots, swipe on a phone, or press the
 *     left and right arrow keys.
 *   - To save data, a photo is only downloaded when its slide is shown or next.
 *   - The headline fades out, changes, and fades back in a moment after the photo.
 */

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { HeroSlide } from "@/types/content";

type Props = {
  brand: string;
  slides: HeroSlide[];
  intervalSecs: number;
  /** Drawn layout shown on "plan" slides (rendered on the server). */
  plan: ReactNode;
};

const arrow =
  "grid place-items-center rounded-full border-[1.5px] border-white/55 bg-[rgba(9,22,6,.35)] font-body font-normal leading-none text-white transition-[background-color,color,border-color,transform] hover:border-gold hover:bg-gold hover:text-gold-ink active:scale-[.92]";

/** Full-width home banner: cross-fading photos with text, arrows, dots, swipe and keyboard control. */
export function HeroSlider({ brand, slides, intervalSecs, plan }: Props) {
  const n = slides.length;

  // ---- State (values React remembers between renders) ----
  // index:     which photo is showing now (0 = first slide).
  const [index, setIndex] = useState(0);
  // textIndex: which slide's headline is showing. It follows index a moment
  //            later, so the text can fade out, change, and fade back in.
  const [textIndex, setTextIndex] = useState(0);
  // swapping:  true during that short fade.
  const [swapping, setSwapping] = useState(false);
  // loaded:    slide numbers whose photo may be downloaded. Starts with the
  //            first two; grows as the visitor moves on. Saves mobile data.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0, 1 % n]));
  // hovering:  true while the mouse or keyboard focus is inside the banner (pauses autoplay).
  const [hovering, setHovering] = useState(false);
  // reduced:   true if the visitor asked for less motion (no autoplay then).
  const reduced = usePrefersReducedMotion();
  // Where a finger or mouse press started, to detect a swipe.
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const rootRef = useRef<HTMLElement>(null);

  // Go to slide k. Numbers wrap around: after the last slide comes the first,
  // and "before the first" is the last. Also allows the next photo to load.
  const show = useCallback(
    (k: number) => {
      const next = ((k % n) + n) % n;
      setIndex(next);
      setLoaded((prev) => (prev.has(next) && prev.has((next + 1) % n) ? prev : new Set([...prev, next, (next + 1) % n])));
      setSwapping(true);
    },
    [n],
  );

  // Swap the text after the fade-out.
  useEffect(() => {
    if (!swapping) return;
    const t = setTimeout(() => {
      setTextIndex(index);
      setSwapping(false);
    }, reduced ? 0 : 280);
    return () => clearTimeout(t);
  }, [swapping, index, reduced]);

  // Autoplay, paused while hovered or focused, and off with reduced motion.
  useEffect(() => {
    if (reduced || hovering || n < 2) return;
    const t = setTimeout(() => show(index + 1), intervalSecs * 1000);
    return () => clearTimeout(t);
  }, [index, reduced, hovering, n, intervalSecs, show]);

  // The slide whose headline and text are shown.
  const current = slides[textIndex] ?? slides[0];
  if (!current) return null;

  // ---- What the visitor sees ----
  // Event handlers on the <section>:
  //   mouse/focus enter and leave -> pause and resume autoplay
  //   left/right arrow keys       -> previous/next slide
  //   pointer down + up           -> a sideways drag of more than 45 px is a swipe

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Highlights"
      // Pulled up under the header so the glass header shows the photo through it.
      className="relative isolate -mt-[var(--hdr-h)] grid min-h-[min(640px,92vh)] touch-pan-y items-center overflow-hidden bg-hero-bg pb-14 pt-[calc(var(--hdr-h)+3rem)] text-hero-fg"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setHovering(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") show(index + 1);
        if (e.key === "ArrowLeft") show(index - 1);
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("a,button")) return;
        pointerStart.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = pointerStart.current;
        pointerStart.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
      }}
      onPointerCancel={() => (pointerStart.current = null)}
    >
      {/* Slides */}
      <div className="absolute inset-0 -z-10 bg-hero-bg">
        {slides.map((s, i) => {
          const on = i === index;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={!on}
              inert={!on}
              className={cn(
                "absolute inset-0 transition-[opacity,visibility] duration-[900ms] ease-in-out",
                on ? "visible opacity-100" : "invisible opacity-0",
              )}
            >
              {loaded.has(i) &&
                (s.media.kind === "image" ? (
                  <Image
                    src={s.media.src}
                    alt={s.media.alt}
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className={cn("object-cover", on && "motion-safe:animate-[hero-zoom_8s_ease-out_both]")}
                  />
                ) : (
                  <div className="absolute inset-0 bg-[#16300f] [&_svg]:block [&_svg]:size-full [&_svg]:opacity-95">{plan}</div>
                ))}
            </div>
          );
        })}
      </div>
      {/* Shade so the text stays readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(90deg,rgba(9,22,6,.86)_0%,rgba(9,22,6,.6)_42%,rgba(9,22,6,.12)_100%),linear-gradient(0deg,rgba(9,22,6,.6)_0%,transparent_40%)]"
      />

      <div className="relative z-[2] mx-auto grid w-full max-w-site gap-4 px-[max(16px,env(safe-area-inset-left,0px))] min-[761px]:max-[1360px]:px-20">
        <div className="grid max-w-[560px] gap-4 pb-9" aria-live="polite">
          <Eyebrow>{brand}</Eyebrow>
          <h1
            className={cn(
              "transition-[opacity,transform] duration-[280ms] ease-in-out",
              swapping && "translate-y-2 opacity-0",
            )}
          >
            {current.title}
          </h1>
          <p
            className={cn(
              "max-w-[56ch] text-base text-hero-fg/80 transition-[opacity,transform] duration-[280ms] ease-in-out",
              swapping && "translate-y-2 opacity-0",
            )}
          >
            {current.text}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/projects" className={buttonClass("gold")}>
              Explore projects
            </Link>
            <Link href="/visit" className={buttonClass("ghost-light")}>
              Book a visit
            </Link>
          </div>
        </div>
      </div>

      {/* Large arrows (tablet and desktop) */}
      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => show(index - 1)}
        className={cn(arrow, "absolute left-[max(16px,env(safe-area-inset-left,0px))] top-1/2 z-[3] -mt-6 size-12 pb-1 text-[30px] max-[760px]:hidden")}
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => show(index + 1)}
        className={cn(arrow, "absolute right-[max(16px,env(safe-area-inset-right,0px))] top-1/2 z-[3] -mt-6 size-12 pb-1 text-[30px] max-[760px]:hidden")}
      >
        ›
      </button>

      {/* Dots, with small arrows on phones */}
      <div className="absolute inset-x-0 bottom-[18px] z-[3] flex items-center justify-center gap-1.5 max-[760px]:bottom-3.5 max-[760px]:left-[max(12px,env(safe-area-inset-left,0px))] max-[760px]:right-auto max-[760px]:justify-start max-[760px]:gap-0.5">
        <button type="button" aria-label="Previous slide" onClick={() => show(index - 1)} className={cn(arrow, "size-[34px] pb-[3px] text-[22px] min-[761px]:hidden")}>
          ‹
        </button>
        <div role="group" aria-label="Choose a slide" className="flex items-center">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${i + 1}`}
              aria-current={i === index}
              onClick={() => show(i)}
              className="group grid h-[26px] w-[26px] place-items-center border-0 bg-transparent p-0 max-[760px]:w-[18px]"
            >
              <span
                className={cn(
                  "h-[9px] rounded-full transition-[width,background-color] duration-300",
                  i === index ? "w-[26px] bg-gold max-[760px]:w-[18px]" : "w-[9px] bg-white/55 group-hover:bg-white",
                )}
              />
            </button>
          ))}
        </div>
        <button type="button" aria-label="Next slide" onClick={() => show(index + 1)} className={cn(arrow, "size-[34px] pb-[3px] text-[22px] min-[761px]:hidden")}>
          ›
        </button>
      </div>
    </section>
  );
}
