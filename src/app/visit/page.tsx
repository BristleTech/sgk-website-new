/**
 * BOOK A SITE VISIT  (/visit, or /visit?project=timmiri-township&plot=7)
 * The form is components/forms/VisitForm.tsx. The project and plot can be
 * pre-picked from the address, as the project page and plot panel do.
 */
import type { Metadata } from "next";
import { VisitForm } from "@/components/forms/VisitForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getAllPlots, getProjects, getVisitSlots } from "@/lib/content";

export const metadata: Metadata = {
  title: "Book a site visit",
  description: "Pick a day and time to walk the land with our team. Visits are free, with pickup from Hoskote or Bengaluru.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function VisitPage({ searchParams }: Props) {
  const [params, projects, plots, slots] = await Promise.all([searchParams, getProjects(), getAllPlots(), getVisitSlots()]);
  return (
    <PageShell>
      <PageHeader
        title="Book a site visit"
        lede="Pick a day and time to walk the land with our team. Visits are free, and we can pick you up from Hoskote or Bengaluru."
      />
      <VisitForm
        projects={projects.map((p) => ({ slug: p.slug, name: p.name, plotNos: plots.filter((x) => x.projectId === p.id).map((x) => x.no) }))}
        slots={slots}
        initialProject={one(params.project)}
        initialPlot={one(params.plot)}
      />
    </PageShell>
  );
}
