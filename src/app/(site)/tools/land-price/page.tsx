/**
 * LAND PRICE CALCULATOR  (/tools/land-price)
 * Not open yet: shows a "coming soon" box. The finished calculator is
 * components/tools/LandPriceCalculator.tsx (takes projects, getCalcSettings()
 * and the site's WhatsApp number).
 */
import type { Metadata } from "next";
import { ComingSoon } from "@/components/tools/ComingSoon";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = {
  title: "Land price calculator",
  description: "See the full cost of a plot, with stamp duty, registration and other charges. Coming soon.",
};

export default function LandPricePage() {
  return (
    <PageShell>
      <PageHeader title="Land price calculator" lede="See the full cost of a plot, with stamp duty, registration and other charges, before you visit." />
      <ToolTabs active="/tools/land-price" />
      <ComingSoon what="land price calculator" text="Soon you'll be able to see the full cost of a plot, with stamp duty and registration, here." />
    </PageShell>
  );
}
