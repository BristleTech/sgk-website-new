/**
 * LAYOUT DRAWING: a simple top-down plan of a project: roads, a park and every
 * plot coloured by status (green available, gold on hold, grey booked,
 * red sold). Used on the hero "plan" slide, and later on project pages.
 */

import { plotPolygon, toPoints } from "@/lib/layout-geometry";
import type { Plot, PlotStatus } from "@/types/content";

const fill: Record<PlotStatus, string> = {
  available: "var(--st-available)",
  hold: "var(--st-hold)",
  booked: "var(--st-booked)",
  sold: "var(--st-sold)",
};

/** Flat drawing of a layout: roads, a park and every plot coloured by status. */
export function LayoutStill({ name, hue, plots, className }: { name: string; hue: number; plots: Plot[]; className?: string }) {
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${name} layout plan`} className={className}>
      <rect width="400" height="260" fill={`hsl(${hue} 28% 26%)`} />
      <rect x="40" y="121" width="320" height="18" fill="#3b3f3a" />
      <rect x="40" y="70" width="320" height="120" fill="none" stroke="#3b3f3a" strokeWidth="8" />
      <rect x="320" y="78" width="34" height="104" rx="4" fill={`hsl(${hue} 40% 38%)`} />
      {plots.map((p, i) => (
        <polygon key={p.no} points={toPoints(plotPolygon(i), 9, 200, 130)} fill={fill[p.status]} />
      ))}
    </svg>
  );
}
