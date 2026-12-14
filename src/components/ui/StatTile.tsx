/**
 * STAT TILE: a white card with a big green number and a small label,
 * e.g. "40 / Total plots" on a project page.
 */

import type { ReactNode } from "react";

export function StatTile({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="grid min-w-0 justify-items-start gap-1.5 rounded-card border border-t-[3px] border-line border-t-gold bg-surface p-[18px] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-accent hover:border-t-gold hover:shadow-lift">
      <b className="block font-display text-[30px] font-bold leading-[1.1] text-accent tabular-nums">{value}</b>
      <small className="text-[13px] text-muted">{label}</small>
    </div>
  );
}
