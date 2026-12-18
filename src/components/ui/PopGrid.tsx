"use client";

/**
 * POP GRID: a grid whose items pop in one after another when it scrolls into view
 * (project cards on the home page and the projects page).
 *
 * Client Component because it watches when the grid becomes visible.
 *
 * How it works:
 *   - Each item gets its position as --pop-i, used for a 90 ms step between items.
 *   - Until the grid is on screen it has data-pop="" (items hidden); then
 *     data-pop="shown" starts the pop-in animation (globals.css, "pop-in").
 *   - The hiding only applies when JavaScript runs and the visitor has not asked
 *     for reduced motion, so the cards are never stuck invisible.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";

export function PopGrid({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  // Number the items (again after every render, so filtered lists stay in order).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--pop-i", String(i)));
  });

  // Start the animation the first time the grid is (partly) on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <div ref={ref} data-pop={shown ? "shown" : ""} className={className}>
      {children}
    </div>
  );
}
