/**
 * EYEBROW: the small gold capital-letter label above a heading
 * (e.g. "FEATURED TOWNSHIP").
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small gold upper-case label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("font-body text-xs font-semibold uppercase leading-none tracking-[.1em] text-gold", className)}>{children}</span>
  );
}
