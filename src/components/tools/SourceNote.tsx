/**
 * SOURCE NOTE: the small grey "Source: … · updated …" line under a figure,
 * so visitors know where each number comes from.
 */

import { formatDay } from "@/lib/calc";
import type { RateSource } from "@/types/content";

export function SourceNote({ source }: { source: RateSource }) {
  return (
    <span className="mt-1.5 block text-[11.5px] leading-[1.4] text-muted">
      Source: {source.source} · updated {formatDay(source.updated)}
    </span>
  );
}
