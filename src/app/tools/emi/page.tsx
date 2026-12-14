/**
 * EMI CALCULATOR  (/tools/emi)
 * Monthly payment on a plot loan. See components/tools/EmiCalculator.tsx.
 */
import type { Metadata } from "next";
import { EmiCalculator } from "@/components/tools/EmiCalculator";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getCalcSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "EMI calculator",
  description: "Work out the monthly payment on a plot loan.",
};

export default async function EmiPage() {
  const settings = await getCalcSettings();
  return (
    <PageShell>
      <PageHeader title="EMI calculator" lede="Work out the monthly payment on a plot loan. Results update as you type." />
      <ToolTabs active="/tools/emi" />
      <EmiCalculator loan={settings.loan} />
      <p className="text-xs text-muted">Default rate and tenure come from calculator settings ({settings.source}). Banks set the final rate.</p>
    </PageShell>
  );
}
