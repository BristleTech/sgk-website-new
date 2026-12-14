/**
 * PILL: small rounded label, e.g. "Ongoing" on project cards.
 * StatusPill picks the colour from the project status.
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ProjectStatus } from "@/types/content";

type Tone = "green" | "gold" | "grey";

const tones: Record<Tone, string> = {
  green: "bg-accent-soft text-accent",
  gold: "bg-gold-soft text-lock",
  grey: "bg-line text-fg",
};

export function Pill({ tone = "green", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex w-max items-center gap-[5px] rounded-full px-[9px] py-[5px] font-body text-[11.5px] font-semibold leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const statusTone = (s: ProjectStatus): Tone => (s === "upcoming" ? "gold" : s === "completed" || s === "sold out" ? "grey" : "green");

export function StatusPill({ status }: { status: ProjectStatus }) {
  return <Pill tone={statusTone(status)}>{status.charAt(0).toUpperCase() + status.slice(1)}</Pill>;
}
