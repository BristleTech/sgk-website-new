/**
 * PRICE TOOL TABS: the row of pill links (Land price, Pincode lookup, EMI,
 * Price analysis) at the top of each tool page. Tools not open yet (see
 * src/lib/tools.ts) wear a lock.
 */

import Link from "next/link";
import { cn } from "@/lib/cn";
import { isLiveTool } from "@/lib/tools";

const TABS = [
  ["/tools/land-price", "Land price"],
  ["/tools/pincode", "Pincode lookup"],
  ["/tools/emi", "EMI"],
  ["/tools/price-analysis", "Price analysis"],
] as const;

export const pillTab = (on: boolean) =>
  cn(
    "whitespace-nowrap rounded-full border-[1.5px] px-3.5 py-2 font-body text-[13px] font-semibold leading-none no-underline",
    on ? "border-accent bg-accent text-accent-ink" : "border-line text-fg hover:border-accent",
  );

export function ToolTabs({ active }: { active: (typeof TABS)[number][0] }) {
  return (
    <nav aria-label="Price tools" className="scrollbar-none flex gap-1.5 overflow-x-auto pb-0.5">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={active === href ? "page" : undefined} className={pillTab(active === href)}>
          {label}
          {isLiveTool(href) ? "" : " 🔒"}
        </Link>
      ))}
    </nav>
  );
}
