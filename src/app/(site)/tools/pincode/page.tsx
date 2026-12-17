/**
 * PINCODE LOOKUP  (/tools/pincode): guidance value, market range, trend and
 * SGK projects nearby, from the figures in Admin > Area rates. Any other
 * pincode, or the visitor's location, shows the nearest area with figures.
 * The tool is components/tools/PincodeLookup.tsx.
 */
import type { Metadata } from "next";
import { PincodeLookup } from "@/components/tools/PincodeLookup";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getAreaRates, getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pincode lookup",
  description: "Check the government guidance value and today's market range for an area, and see SGK projects nearby.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PincodePage({ searchParams }: Props) {
  const [{ rates, sources }, projects, { q }] = await Promise.all([getAreaRates(), getProjects(), searchParams]);
  const nearby = projects.map((p) => ({ slug: p.slug, name: p.name, lat: p.lat, lng: p.lng, availablePlots: p.availablePlots, fromRate: p.fromRatePerSqft }));
  return (
    <PageShell>
      <PageHeader
        title="Pincode lookup"
        lede="Check the government guidance value and today's market range for an area, and see SGK projects nearby. Type any pincode, or use your location."
      />
      <ToolTabs active="/tools/pincode" />
      <PincodeLookup rates={rates} sources={sources} projects={nearby} initial={typeof q === "string" ? q.slice(0, 40) : (rates[0]?.pincode ?? "")} />
    </PageShell>
  );
}
