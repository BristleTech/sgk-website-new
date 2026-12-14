/**
 * PINCODE LOOKUP  (/tools/pincode)
 * Guidance value, market range and trend for an area, plus SGK projects nearby.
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

export default async function PincodePage() {
  const [{ rates, sources }, projects] = await Promise.all([getAreaRates(), getProjects()]);
  return (
    <PageShell>
      <PageHeader title="Pincode lookup" lede="Check the government guidance value and today's market range for an area, and see SGK projects nearby." />
      <ToolTabs active="/tools/pincode" />
      <PincodeLookup
        rates={rates}
        sources={sources}
        projects={projects.map((p) => ({ slug: p.slug, name: p.name, lat: p.lat, lng: p.lng, availablePlots: p.availablePlots, fromRate: p.fromRatePerSqft }))}
      />
    </PageShell>
  );
}
