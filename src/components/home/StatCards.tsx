/**
 * STAT CARDS: the four "SGK in numbers" cards (years, customers, partners, staff).
 * onDark = the style for the green home band; without it, the white-card
 * style used on the About page.
 */

import { StatIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { HomeStat } from "@/types/content";
import { CountUp } from "./CountUp";

/** Four stat cards with count-up numbers. onDark for the green home band. */
export function StatCards({ stats, onDark }: { stats: HomeStat[]; onDark?: boolean }) {
  return (
    <ul className="reveal grid grid-cols-2 gap-3 min-[760px]:grid-cols-4">
      {stats.map((s) => (
        <li
          key={s.label}
          className={cn(
            "group grid min-w-0 justify-items-start gap-1.5 rounded-card border border-t-[3px] p-[18px] transition-[transform,box-shadow,border-color,background-color] duration-200 hover:-translate-y-1 hover:shadow-lift",
            onDark
              ? "border-white/[.18] border-t-gold-2 bg-white/[.07] text-white hover:border-white/40 hover:border-t-gold-2 hover:bg-white/[.12]"
              : "border-line border-t-gold bg-surface hover:border-accent hover:border-t-gold",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "grid size-11 place-items-center rounded-xl text-gold-2 transition-transform duration-300 group-hover:-rotate-[8deg] group-hover:scale-110",
              onDark ? "bg-white/[.12]" : "bg-brand",
            )}
          >
            <StatIcon name={s.icon} className="size-[22px]" />
          </span>
          <b className={cn("block font-display text-[30px] font-bold leading-[1.1] tabular-nums", onDark ? "text-gold-2" : "text-accent")}>
            <CountUp value={s.value} />
            {s.suffix}
          </b>
          <small className={cn("text-[13px]", onDark ? "text-[#eef4e8]/80" : "text-muted")}>{s.label}</small>
        </li>
      ))}
    </ul>
  );
}
