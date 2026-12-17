/**
 * EMI CALCULATOR  (/tools/emi)
 * Not open yet: shows a "coming soon" box. The finished calculator is
 * components/tools/EmiCalculator.tsx (takes getCalcSettings().loan).
 */
import type { Metadata } from "next";
import { ComingSoon } from "@/components/tools/ComingSoon";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = {
  title: "EMI calculator",
  description: "Work out the monthly payment on a plot loan. Coming soon.",
};

export default function EmiPage() {
  return (
    <PageShell>
      <PageHeader title="EMI calculator" lede="Work out the monthly payment on a plot loan." />
      <ToolTabs active="/tools/emi" />
      <ComingSoon what="EMI calculator" text="Soon you'll be able to work out the monthly instalment on a plot loan here." />
    </PageShell>
  );
}
