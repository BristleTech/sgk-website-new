/**
 * CONNECTIVITY MAP: the project in the middle, nearby places around it.
 * Direction = the place's compass bearing; distance from the centre grows with
 * the square root of the km, so near and far places both fit. Not to scale.
 */

import type { Project } from "@/types/content";

export function ConnectivityMap({ name, connectivity }: { name: string; connectivity: Project["connectivity"] }) {
  const maxKm = Math.max(1, ...connectivity.map((c) => c.km));
  return (
    <svg viewBox="-150 -150 300 300" role="img" aria-label={`Connectivity map of ${name}. Distances are listed beside it.`} className="block h-auto w-full">
      {[1 / 3, 2 / 3, 1].map((f) => (
        <circle key={f} r={f * 120} fill="none" stroke="var(--line)" strokeDasharray="3 4" />
      ))}
      {connectivity.map((c) => {
        const r = 24 + Math.sqrt(c.km / maxKm) * 96;
        const a = ((c.bearing - 90) * Math.PI) / 180;
        const cx = Math.cos(a) * r;
        const cy = Math.sin(a) * r;
        return (
          <g key={c.place}>
            <line x1="0" y1="0" x2={cx} y2={cy} stroke="var(--accent)" strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r="5" fill="var(--gold)" />
            <text x={cx} y={cy + (cy < 0 ? -10 : 18)} textAnchor="middle" fontSize="11" fill="var(--fg)">
              {c.place}
            </text>
          </g>
        );
      })}
      <circle r="9" fill="var(--accent)" />
      <text y="26" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--fg)">
        {name}
      </text>
      <text x="0" y="-130" textAnchor="middle" fontSize="10" fill="var(--muted)">
        N ↑ · not to scale
      </text>
    </svg>
  );
}
