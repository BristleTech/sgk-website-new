/**
 * PRICE ANALYSIS  (/tools/price-analysis)
 * Not open yet: shows a "coming soon" box over a blurred preview. When the
 * price data is stored, this becomes a page for signed-in buyers
 * (components/ui/SignInGate.tsx for everyone else).
 */
import type { Metadata } from "next";
import { ComingSoon } from "@/components/tools/ComingSoon";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = {
  title: "Price analysis",
  description: "How SGK plot rates have moved, where they could go, and how areas compare. Coming soon.",
};

export default function PriceAnalysisPage() {
  return (
    <PageShell>
      <PageHeader title="Price analysis" lede="How SGK plot rates have moved, where they could go, and how areas compare." />
      <ToolTabs active="/tools/price-analysis" />
      <ComingSoon what="price analysis" text="Soon you'll be able to see price history, 3 and 5 year ranges and area comparisons here." />
      <div aria-hidden="true" className="pointer-events-none mt-1.5 grid grid-cols-1 gap-3.5 opacity-55 blur-[3px] min-[760px]:grid-cols-3">
        {["Price history", "3 and 5 year range", "Compare areas"].map((t) => (
          <div key={t} className="grid gap-1.5 rounded-card border border-line border-t-[3px] border-t-gold bg-surface p-[18px]">
            <small className="text-[13px] text-muted">{t}</small>
            <b className="font-display text-[30px] font-bold text-accent">₹ ••••</b>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
