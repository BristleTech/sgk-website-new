/**
 * TOOL CARDS: "Check prices before you visit". Three cards linking to the
 * land price, pincode and EMI calculators. Tools not open yet (see
 * src/lib/tools.ts) wear a lock and say "Coming soon".
 */

import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/cn";
import { isLiveTool } from "@/lib/tools";
import type { ToolTeaser } from "@/types/content";

export function ToolCards({ tools }: { tools: ToolTeaser[] }) {
  return (
    <div className="reveal grid gap-4">
      <SectionHeading id="tools-h">Check prices before you visit</SectionHeading>
      <div className="grid grid-cols-1 gap-3.5 min-[760px]:grid-cols-3">
        {tools.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="group grid min-w-0 grid-rows-[auto_auto_1fr_auto] gap-2 rounded-card border border-line border-t-[3px] border-t-gold bg-surface p-[18px] text-fg no-underline transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-accent hover:border-t-gold hover:shadow-lift"
          >
            <span
              aria-hidden="true"
              className="grid size-[46px] place-items-center rounded-xl bg-brand font-display text-[19px] font-bold leading-none text-gold-2 transition-transform duration-300 group-hover:-rotate-[8deg] group-hover:scale-110"
            >
              {t.icon}
            </span>
            <h3>{t.title}</h3>
            <p className="text-[13.5px] text-muted">{t.text}</p>
            <span
              aria-hidden="true"
              className={cn(
                buttonClass("ghost", "sm"),
                "mt-1 self-end justify-self-start group-hover:bg-accent group-hover:text-accent-ink",
              )}
            >
              {isLiveTool(t.href) ? "Open the tool →" : "🔒 Coming soon"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
