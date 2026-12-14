/**
 * EXPLORER PAGE (Server Component): loads one project's plots and landmarks and
 * hands them to the interactive LayoutExplorer. Shared by
 * /projects/[slug]/layout and /projects/[slug]/plot/[no].
 */

import { notFound } from "next/navigation";
import { getLandmarks, getPlotStatusCounts, getProjectBySlug, getPublicPlots } from "@/lib/content";
import { streetArtMarkup } from "@/lib/aerial-art";
import { siteUrl } from "@/lib/site-url";
import { AerialArt } from "./AerialScene";
import { LayoutExplorer } from "./LayoutExplorer";

export async function ExplorerPage({ slug, plotNo }: { slug: string; plotNo?: string }) {
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const [plots, counts, landmarks] = await Promise.all([getPublicPlots(project.id), getPlotStatusCounts(project.id), getLandmarks(project.id)]);

  let initialPlot: number | null = null;
  if (plotNo !== undefined) {
    initialPlot = Number(plotNo);
    if (!plots.some((p) => p.no === initialPlot)) notFound(); // /plot/999 is a missing page
  }

  return (
    <LayoutExplorer
      project={{ slug: project.slug, name: project.name }}
      plots={plots}
      counts={counts}
      landmarks={landmarks}
      art={<AerialArt projectId={project.id} plotCount={plots.length} />}
      streetArt={
        // Safe: drawn from numbers only (lib/aerial-art.ts).
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: streetArtMarkup() }} />
      }
      initialPlot={initialPlot}
      siteUrl={siteUrl}
    />
  );
}
