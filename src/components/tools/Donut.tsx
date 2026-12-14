/**
 * DONUT CHART: the cost breakdown ring on the land price calculator, with
 * the total in the middle. Each slice is a stroked circle segment.
 */

import { lakhOrCrore, inr } from "@/lib/format";
import type { CostPart } from "@/lib/calc";

export function Donut({ parts, total }: { parts: CostPart[]; total: number }) {
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <svg viewBox="-100 -100 200 200" className="mx-auto block size-[180px]" role="img" aria-label={`Cost breakdown, total ${inr(total)}`}>
      {total > 0 ? (
        parts
          .filter((p) => p.value > 0)
          .map((p) => {
            const len = (p.value / total) * C;
            const el = (
              <circle key={p.label} r={R} fill="none" stroke={p.colour} strokeWidth="26" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} transform="rotate(-90)">
                <title>{`${p.label}: ${inr(p.value)}`}</title>
              </circle>
            );
            offset += len;
            return el;
          })
      ) : (
        <circle r={R} fill="none" stroke="var(--line)" strokeWidth="26" />
      )}
      <text y="-4" textAnchor="middle" fontSize="11" fill="var(--muted)">
        Total
      </text>
      <text y="16" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--fg)" className="font-display">
        {total ? lakhOrCrore(total) : "—"}
      </text>
    </svg>
  );
}
