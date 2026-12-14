/**
 * PROJECTS LIST  (/projects)
 *
 * Filter bar, a "N of M projects" line, then a grid of project cards, or a
 * map with ?view=map. The filters live in the address (?status=...&city=...),
 * so this Server Component reads them and filters here; nothing is filtered
 * in the browser.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFilters } from "@/components/projects/ProjectFilters";
import { ProjectMap } from "@/components/projects/ProjectMap";
import { buttonClass } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getAllPlots, getProjects } from "@/lib/content";
import { filterBounds, filterProjects, filtersActive, readFilters } from "@/lib/projects/filters";

export const metadata: Metadata = {
  title: "Projects",
  description: "Plotted layouts across Karnataka, Andhra Pradesh and Tamil Nadu, with plot availability for each project.",
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, projects, allPlots] = await Promise.all([searchParams, getProjects(), getAllPlots()]);

  const listed = allPlots.filter((x) => projects.some((p) => p.id === x.projectId));
  const bounds = filterBounds(listed);
  const f = readFilters(params, bounds);
  const active = filtersActive(f, bounds);
  const list = filterProjects(projects, listed, f, bounds);

  // Drop-down choices come from the projects themselves, so a new city appears on its own.
  const cities = [...new Set(projects.map((p) => p.city))].map((c) => [c.toLowerCase(), c] as [string, string]);
  const approvals = [...new Set(projects.map((p) => p.approval))];
  const query = new URLSearchParams(
    Object.entries(params).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : Array.isArray(v) && v[0] ? [[k, v[0]]] : [])),
  ).toString();
  const clearHref = f.view === "map" ? "/projects?view=map" : "/projects";

  return (
    <PageShell>
      <PageHeader
        title="Projects"
        lede="Plotted layouts across Karnataka, Andhra Pradesh and Tamil Nadu, with live plot availability."
      />
      <ProjectFilters values={f} bounds={bounds} cities={cities} approvals={approvals} query={query} />

      <p className="text-[13.5px] text-muted tabular-nums" aria-live="polite">
        {list.length} of {projects.length} projects
        {active && (
          <>
            {" · "}
            <Link href={clearHref} scroll={false}>
              Clear filters
            </Link>
          </>
        )}
      </p>

      {list.length === 0 ? (
        <div className="rounded-card border-[1.5px] border-dashed border-line p-[18px] text-center text-muted">
          <h2 className="mb-1.5 text-[17px] text-fg">No projects match</h2>
          <p>Try a wider price band or plot size.</p>
          <p className="mt-2.5">
            <Link href={clearHref} scroll={false} className={buttonClass("ghost", "sm")}>
              Clear filters
            </Link>
          </p>
        </div>
      ) : f.view === "map" ? (
        <ProjectMap projects={list} />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
          {list.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      )}
    </PageShell>
  );
}
