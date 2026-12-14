/**
 * LAND PRICE CALCULATOR  (/tools/land-price)
 * The full cost of a plot before you visit. The calculator itself is
 * components/tools/LandPriceCalculator.tsx; rates come from calc settings.
 */
import type { Metadata } from "next";
import { LandPriceCalculator } from "@/components/tools/LandPriceCalculator";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { formatDay } from "@/lib/calc";
import { getCalcSettings, getProjects, getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Land price calculator",
  description: "See the full cost of a plot, with stamp duty, registration and other charges, before you visit.",
};

export default async function LandPricePage() {
  const [projects, settings, site] = await Promise.all([getProjects(), getCalcSettings(), getSiteSettings()]);
  return (
    <PageShell>
      <PageHeader title="Land price calculator" lede="See the full cost of a plot, with stamp duty, registration and other charges, before you visit." />
      <ToolTabs active="/tools/land-price" />
      <LandPriceCalculator
        projects={projects.map((p) => ({ slug: p.slug, name: p.name, state: p.state, fromRate: p.fromRatePerSqft }))}
        settings={settings}
        whatsapp={site.whatsapp}
      />
      <p className="text-xs text-muted">
        {settings.source} · updated {formatDay(settings.updated)}. Figures are estimates; the sale agreement has the final amounts.
      </p>
    </PageShell>
  );
}
