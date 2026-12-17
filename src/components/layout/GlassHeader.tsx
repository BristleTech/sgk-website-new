"use client";

/**
 * GLASS HEADER SHELL: the <header> element itself, as frosted glass.
 *
 * Client Component because it watches scrolling and the current address.
 *
 * Two looks:
 *   - "hero": on the home page, while the banner photo is behind the bar
 *     (not scrolled yet). Clear glass with white text, so the photo shows.
 *   - normal: everywhere else, and on the home page once scrolled.
 *     Light frosted white with dark text.
 * The look is exposed as data-hero on the header; children style themselves
 * with Tailwind's group-data-[hero]/hdr: variant (see HeaderNav and Logo).
 */

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export function GlassHeader({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overHero = path === "/" && !scrolled;

  return (
    <header
      data-hero={overHero ? "" : undefined}
      className={cn(
        "group/hdr sticky top-0 z-50 border-b text-fg transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300",
        overHero
          ? // Fully transparent over the photo: no tint, blur or dividing line, so the
            // banner runs unbroken to the top. The banner darkens its own top edge
            // so the white menu text stays readable (see HeroSlider).
            "border-transparent bg-transparent shadow-none"
          : // Frosted white over page content. Browsers without backdrop-filter get a solid bar.
            "border-white/60 bg-white/55 shadow-[0_8px_32px_rgba(9,22,6,.10),inset_0_1px_0_rgba(255,255,255,.7)] backdrop-blur-xl backdrop-saturate-[1.8] supports-[not((backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px)))]:bg-surface",
      )}
    >
      {children}
    </header>
  );
}
