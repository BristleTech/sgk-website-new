"use client";

/**
 * THEME TOGGLE (◐): switches between light and dark.
 * It sets data-theme="light" or "dark" on <html>; the colours in globals.css
 * change from that. The choice is saved in localStorage as "sgk-theme".
 */

import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";

/** Switches between light and dark, and remembers the choice. */
export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const current = root.getAttribute("data-theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("sgk-theme", next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }
  return (
    <IconButton aria-label="Switch between light and dark theme" onClick={toggle} className={cn(className)}>
      <span aria-hidden="true">◐</span>
    </IconButton>
  );
}
