/**
 * BAND: a full-width coloured stripe that holds one home page section.
 * The home page alternates "tint" (light green) and "green" (deep green).
 */

import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

/** Full-width home band: light brand tint or deep green gradient. */
export function Band({ tone, children, labelledBy }: { tone: "tint" | "green"; children: ReactNode; labelledBy?: string }) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        "py-[clamp(40px,6vw,68px)]",
        tone === "tint" ? "bg-tint" : "bg-[linear-gradient(160deg,var(--brand)_0%,var(--brand-deep)_100%)] text-[#eef4e8]",
      )}
    >
      <Container className="grid gap-7">{children}</Container>
    </section>
  );
}
