"use client";

/**
 * COUNT-UP NUMBER: counts from 0 to the value when it scrolls into view
 * (e.g. 0 -> 600 for "Happy customers").
 * The server always sends the final number, so the right figure shows even
 * without JavaScript, or when the visitor prefers less motion.
 */

import { useEffect, useRef } from "react";

/**
 * Counts up to value when it scrolls into view. The server renders the final number,
 * so it is correct without JavaScript and with reduced motion.
 */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: leave it
    const fmt = (v: number) => Math.round(v).toLocaleString("en-IN");
    el.textContent = "0";
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / 1400);
          el.textContent = fmt(value * (1 - Math.pow(1 - k, 3)));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = fmt(value);
    };
  }, [value]);

  return <span ref={ref}>{value.toLocaleString("en-IN")}</span>;
}
