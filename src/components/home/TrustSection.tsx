/**
 * TRUST SECTION: "Rooted in Values, Built for Generations" heading, intro text
 * and three numbered cards (01, 02, 03).
 */

import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TrustPoint } from "@/types/content";

export function TrustSection({ title, intro, points }: { title: string; intro: string; points: TrustPoint[] }) {
  return (
    <div className="reveal grid gap-4">
      <SectionHeading id="trust-h">{title}</SectionHeading>
      {intro && <p className="max-w-[780px] text-base text-muted">{intro}</p>}
      <ol className="grid grid-cols-1 gap-3 min-[760px]:grid-cols-3">
        {points.map((t, i) => (
          <li
            key={t.title}
            className="grid min-w-0 content-start gap-1.5 rounded-card border border-line border-t-[3px] border-t-gold bg-surface p-[18px] transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-lift"
          >
            <span aria-hidden="true" className="font-mono text-xs font-semibold leading-none text-gold">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3>{t.title}</h3>
            <p className="text-[13.5px] text-muted">{t.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
