/**
 * PRICE ANALYSIS  (/tools/price-analysis)
 * For signed-in buyers only (price history, projections, area comparison).
 * Sign-in works, but the price data isn't stored yet, so everyone still sees
 * the gate and a blurred preview for now.
 */
import type { Metadata } from "next";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { SignInGate } from "@/components/ui/SignInGate";

export const metadata: Metadata = {
  title: "Price analysis",
  description: "How SGK plot rates have moved, where they could go, and how areas compare. Sign in to see it.",
};

export default function PriceAnalysisPage() {
  return (
    <PageShell>
      <PageHeader title="Price analysis" lede="How SGK plot rates have moved, where they could go, and how areas compare." />
      <ToolTabs active="/tools/price-analysis" />
      <SignInGate what="price analysis" next="/tools/price-analysis" />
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
