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
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { HeroSlide, HomeStat } from "@/types/content";

type Props = {
  brand: string;
  slides: HeroSlide[];
  intervalSecs: number;
  /** Drawn layout shown on "plan" slides (rendered on the server). */
  plan: ReactNode;
  /** Key numbers shown along the bottom of the banner (laptops and up). */
  stats?: Pick<HomeStat, "label" | "value" | "suffix">[];
};

const arrow =
  "grid place-items-center rounded-full border-[1.5px] border-white/55 bg-[rgba(9,22,6,.35)] font-body font-normal leading-none text-white transition-[background-color,color,border-color,transform] hover:border-gold hover:bg-gold hover:text-gold-ink active:scale-[.92]";

/** Full-width home banner: cross-fading photos with text, arrows, dots, swipe and keyboard control. */
export function HeroSlider({ brand, slides, intervalSecs, plan, stats = [] }: Props) {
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
      // Ends exactly between the floating call and WhatsApp buttons (FloatingContact:
      // 16px from the bottom, 54px buttons, 10px gap; 12/46/8 on phones), pulled up under the
      // transparent header so the photo starts at the very top.
      className="relative isolate -mt-[var(--hdr-h)] flex min-h-[calc(100svh-75px-env(safe-area-inset-bottom,0px))] max-[760px]:min-h-[calc(100svh-62px-env(safe-area-inset-bottom,0px))] touch-pan-y flex-col overflow-hidden bg-hero-bg pb-[calc(40px+env(safe-area-inset-bottom,0px))] pt-[calc(var(--hdr-h)+2rem)] min-[761px]:pb-[calc(72px+env(safe-area-inset-bottom,0px))] text-hero-fg"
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
        className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(180deg,rgba(9,22,6,.45)_0%,transparent_calc(var(--hdr-h)+80px)),linear-gradient(90deg,rgba(9,22,6,.62)_0%,rgba(9,22,6,.3)_45%,transparent_75%),linear-gradient(0deg,rgba(9,22,6,.28)_0%,transparent_22%)]"
      />

      {/* Main content: headline, text, buttons (and key numbers on phones and tablets). */}
      <div className="relative z-[2] mx-auto flex w-full max-w-header flex-1 items-center gap-10 px-[max(16px,env(safe-area-inset-left,0px))]">
        <div className="grid max-w-[760px] gap-5 [text-shadow:0_2px_14px_rgba(0,0,0,.35)] min-[761px]:gap-6" aria-live="polite">
          <p className="m-0 flex items-center gap-3 font-body text-[12px] font-semibold uppercase tracking-[.24em] text-white/90 min-[761px]:text-[13px]">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            {brand}
          </p>
          <h1
            className={cn(
              "max-w-[15ch] text-[clamp(36px,6vw,76px)] leading-[1.05] tracking-[-.02em] transition-[opacity,transform] duration-[280ms] ease-in-out",
              swapping && "translate-y-2 opacity-0",
            )}
          >
            {current.title}
          </h1>
          <p
            className={cn(
              "m-0 max-w-[54ch] text-[clamp(15px,1.2vw,19px)] leading-relaxed text-hero-fg/85 transition-[opacity,transform] duration-[280ms] ease-in-out",
              swapping && "translate-y-2 opacity-0",
            )}
          >
            {current.text}
          </p>
          <div className="mt-1 flex flex-wrap gap-3">
            <Link href="/projects" className={buttonClass("gold", "lg", "max-[479px]:w-full")}>
              Explore projects
            </Link>
            <Link href="/visit" className={buttonClass("ghost-light", "lg", "max-[479px]:w-full")}>
              Book a site visit
            </Link>
          </div>
          {/* Key numbers under the buttons on phones and tablets (on laptops they sit in the bottom bar). */}
          {stats.length > 0 && (
            <dl className="m-0 mt-3 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/20 pt-5 min-[600px]:grid-cols-4 min-[1024px]:hidden">
              {stats.map((st) => (
                <Stat key={st.label} stat={st} />
              ))}
            </dl>
          )}
        </div>
      </div>

      {/* Bottom bar: slide counter, dots and arrows on the left; key numbers on the right (laptops and up).
          Extra right padding below 1540 px keeps it clear of the floating contact buttons. */}
      <div className="relative z-[3] mx-auto mt-10 w-full max-w-header px-[max(16px,env(safe-area-inset-left,0px))] min-[761px]:max-[1539px]:pr-[96px]">
        <div className="flex items-center justify-between gap-8 border-t border-white/25 pt-5 [text-shadow:0_1px_8px_rgba(0,0,0,.4)]">
          <div className="flex items-center gap-4">
            <p className="m-0 shrink-0 whitespace-nowrap font-display leading-none" aria-hidden="true">
              <span className="text-[26px] font-bold tabular-nums">{String(index + 1).padStart(2, "0")}</span>
              <span className="ml-1.5 text-sm text-white/60 tabular-nums">/ {String(n).padStart(2, "0")}</span>
            </p>
            <div role="group" aria-label="Choose a slide" className="flex items-center max-[420px]:hidden min-[1024px]:max-[1279px]:hidden">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => show(i)}
                  className="group grid h-[26px] w-[22px] place-items-center border-0 bg-transparent p-0"
                >
                  <span
                    className={cn(
                      "h-[6px] rounded-full transition-[width,background-color] duration-300",
                      i === index ? "w-[22px] bg-gold" : "w-[6px] bg-white/55 group-hover:bg-white",
                    )}
                  />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous slide" onClick={() => show(index - 1)} className={cn(arrow, "size-10 pb-[3px] text-[24px]")}>
                ‹
              </button>
              <button type="button" aria-label="Next slide" onClick={() => show(index + 1)} className={cn(arrow, "size-10 pb-[3px] text-[24px]")}>
                ›
              </button>
            </div>
          </div>

          {stats.length > 0 && (
            <dl className="m-0 hidden grid-cols-4 gap-x-8 min-[1024px]:grid min-[1440px]:gap-x-12">
              {stats.map((st) => (
                <Stat key={st.label} stat={st} />
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

/** One key number: big value with a gold suffix, small caps label underneath. */
function Stat({ stat }: { stat: Pick<HomeStat, "label" | "value" | "suffix"> }) {
  return (
    <div className="grid gap-1.5">
      <dt className="order-2 text-[11px] font-semibold uppercase tracking-[.14em] text-white/85 min-[1024px]:whitespace-nowrap">{stat.label}</dt>
      <dd className="order-1 m-0 font-display text-[24px] font-bold leading-none min-[761px]:text-[26px]">
        {stat.value}
        <span className="text-gold">{stat.suffix}</span>
      </dd>
    </div>
  );
}
