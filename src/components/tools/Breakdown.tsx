/**
 * BREAKDOWN LIST: label / amount rows with a coloured dot, and a bold total
 * row. Used under the calculators.
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Row = { label: ReactNode; value: ReactNode; colour?: string; total?: boolean };

export function Breakdown({ rows }: { rows: Row[] }) {
  return (
    <dl className="grid">
      {rows.map((r, i) => (
        <div key={i} className={cn("flex justify-between gap-2.5 py-[7px] text-sm", r.total ? "text-[15px] font-bold" : "border-b border-line")}>
          <dt className="inline-flex items-center gap-1.5">
            {r.colour && <span aria-hidden="true" className="inline-block size-2.5 rounded-[3px]" style={{ background: r.colour }} />}
            {r.label}
          </dt>
          <dd className="font-bold tabular-nums">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
