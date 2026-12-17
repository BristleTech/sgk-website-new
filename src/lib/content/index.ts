// The single place pages get content from.
//
// With DATABASE_URL set, everything comes from PostgreSQL:
//   - projects and plots from their own tables (run `npm run db:seed` once to
//     load the samples, then edit them in Admin > Projects, Plots, Pricing);
//   - every other piece of content from site_content, one row per key (see
//     keys.ts). A key without a row uses its sample from src/data.
// Without DATABASE_URL, the samples in src/data are used.
//
// Reads are cached (unstable_cache, tag CONTENT_TAG) so pages stay fast and
// can be built ahead of time. Every admin save clears the tag and refreshes
// the pages (src/modules/content/actions.ts). Changes made straight in the
// database (npm run db:seed, SQL, a restored backup) show within
// CACHE_SECONDS, or at once after any admin save.
import "server-only";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getDb } from "@/db";
import { plots as plotsTable, projects as projectsTable, siteContent } from "@/db/schema";
import { landmarks as sampleLandmarks } from "@/data/landmarks";
import { plots as samplePlots, projects as sampleProjects } from "@/data/projects";
import type {
  LeadFollowUp,
  AboutPage,
  AreaRate,
  AreaRateSources,
  Branch,
  CalcSettings,
  Faq,
  HomeContent,
  Insight,
  Job,
  Landmark,
  LegalPage,
  MdNote,
  Opportunity,
  PartnerType,
  Plot,
  PlotStatus,
  Project,
  ProjectSummary,
  PublicPlot,
  SiteSettings,
  Testimonial,
  VisitSlots,
} from "@/types/content";
import { CONTENT, CONTENT_TAG, type ContentKey, type ContentOf } from "./keys";

type Catalog = { projects: (Project & { landmarks: Landmark[] })[]; plots: Plot[] };

/* ---------- Database reads (cached) ---------- */

/** How long a read may be reused before the database is asked again. */
const CACHE_SECONDS = 300;

const loadKey = unstable_cache(
  async (key: string): Promise<unknown> => {
    const db = getDb();
    if (!db) return null;
    const [row] = await db.select({ data: siteContent.data }).from(siteContent).where(eq(siteContent.key, key));
    return row?.data ?? null;
  },
  ["site-content-key"],
  { tags: [CONTENT_TAG], revalidate: CACHE_SECONDS },
);

const loadCatalog = unstable_cache(
  async (): Promise<Catalog> => {
    const db = getDb()!;
    const [rows, plotRows] = await Promise.all([
      db.select().from(projectsTable).where(eq(projectsTable.published, true)).orderBy(asc(projectsTable.sortOrder), asc(projectsTable.slug)),
      db.select().from(plotsTable).orderBy(asc(plotsTable.projectId), asc(plotsTable.no)),
    ]);
    const live = new Set(rows.map((r) => r.id));
    return {
      projects: rows.map((r) => ({ ...r.data, id: r.id, slug: r.slug, sortOrder: r.sortOrder, landmarks: r.landmarks })),
      plots: plotRows
        .filter((p) => live.has(p.projectId))
        .map((p) => ({
          projectId: p.projectId,
          no: p.no,
          status: p.status as PlotStatus,
          facing: p.facing as Plot["facing"],
          width: p.width,
          depth: p.depth,
          sqft: p.sqft,
          roadWidth: p.roadWidth as Plot["roadWidth"],
          corner: p.corner,
          park: p.park,
          ratePerSqft: p.ratePerSqft,
          price: p.price,
        })),
    };
  },
  ["site-catalog"],
  { tags: [CONTENT_TAG], revalidate: CACHE_SECONDS },
);

/** One content key: the saved value, or the sample when nothing is saved yet. Deduplicated per request. */
const getContent = cache(async <K extends ContentKey>(key: K): Promise<ContentOf<K>> => {
  if (!getDb()) return CONTENT[key].sample;
  const saved = await loadKey(key);
  return (saved ?? CONTENT[key].sample) as ContentOf<K>;
});

/** Published projects (in display order) and their plots. */
const getCatalog = cache(async (): Promise<Catalog> => {
  if (!getDb()) return { projects: sampleProjects.map((p) => ({ ...p, landmarks: sampleLandmarks[p.id] ?? [] })), plots: samplePlots };
  return loadCatalog();
});

/* ---------- Site ---------- */

export async function getSiteSettings(): Promise<SiteSettings> {
  return getContent("site");
}

export async function getHomeContent(): Promise<HomeContent> {
  return getContent("home");
}

/* ---------- Projects and plots ---------- */

function summarise(project: Project, plots: Plot[]): ProjectSummary {
  const own = plots.filter((p) => p.projectId === project.id);
  return {
    ...project,
    totalPlots: own.length,
    availablePlots: own.filter((p) => p.status === "available").length,
    // Rate 0 means "price on request", so it never counts as the lowest price.
    fromRatePerSqft: own.some((p) => p.ratePerSqft > 0) ? Math.min(...own.filter((p) => p.ratePerSqft > 0).map((p) => p.ratePerSqft)) : null,
  };
}

function withoutLandmarks(p: Project & { landmarks: Landmark[] }): Project {
  const copy: Project & { landmarks?: Landmark[] } = { ...p };
  delete copy.landmarks;
  return copy;
}

/** Published projects in display order, with plot counts and the lowest rate. */
export async function getProjects(): Promise<ProjectSummary[]> {
  const { projects, plots } = await getCatalog();
  return [...projects].sort((a, b) => a.sortOrder - b.sortOrder).map((p) => summarise(withoutLandmarks(p), plots));
}

export async function getProjectBySlug(slug: string): Promise<ProjectSummary | null> {
  const { projects, plots } = await getCatalog();
  const project = projects.find((p) => p.slug === slug);
  return project ? summarise(withoutLandmarks(project), plots) : null;
}

export async function getFeaturedProject(): Promise<ProjectSummary | null> {
  const list = await getProjects();
  return list.find((p) => p.isFeatured) ?? null;
}

export async function getPlots(projectId: string): Promise<Plot[]> {
  return (await getCatalog()).plots.filter((p) => p.projectId === projectId);
}

/** Every plot of every published project (the projects list uses it for the price and size filters). */
export async function getAllPlots(): Promise<Plot[]> {
  return (await getCatalog()).plots;
}

/**
 * Plots as a signed-out visitor may see them: number and status only.
 * The layout explorer receives only this, so prices never reach the browser.
 */
export async function getPublicPlots(projectId: string): Promise<PublicPlot[]> {
  return (await getPlots(projectId)).map(({ no, status }) => ({ no, status }));
}

/** How many plots of a project have each status. */
export async function getPlotStatusCounts(projectId: string): Promise<Record<PlotStatus, number>> {
  const counts: Record<PlotStatus, number> = { available: 0, hold: 0, sold: 0 };
  for (const p of await getPlots(projectId)) counts[p.status]++;
  return counts;
}

/** The smallest plot size (sq ft) in a project, or null when it has no plots yet. */
export async function getSmallestPlotSqft(projectId: string): Promise<number | null> {
  const own = await getPlots(projectId);
  return own.length ? Math.min(...own.map((p) => p.sqft)) : null;
}

export async function getLandmarks(projectId: string): Promise<Landmark[]> {
  return (await getCatalog()).projects.find((p) => p.id === projectId)?.landmarks ?? [];
}

/* ---------- Home sections, FAQ, tools ---------- */

export async function getTestimonials(): Promise<Testimonial[]> {
  return getContent("testimonials");
}

export async function getFaqs(options: { homeOnly?: boolean } = {}): Promise<Faq[]> {
  const faqs = await getContent("faqs");
  return options.homeOnly ? faqs.filter((f) => f.showOnHome) : faqs;
}

export async function getCalcSettings(): Promise<CalcSettings> {
  return getContent("calcSettings");
}

export async function getAreaRates(): Promise<{ rates: AreaRate[]; sources: AreaRateSources }> {
  const [rates, sources] = await Promise.all([getContent("areaRates"), getContent("areaRateSources")]);
  return { rates, sources };
}

export async function getLeadFollowUp(): Promise<LeadFollowUp> {
  return getContent("leadFollowUp");
}

export async function getVisitSlots(): Promise<VisitSlots> {
  return getContent("visitSlots");
}

/* ---------- Company pages ---------- */

export async function getAboutPages(): Promise<AboutPage[]> {
  return getContent("aboutPages");
}

export async function getMdNote(): Promise<MdNote> {
  return getContent("mdNote");
}

export async function getPartnerTypes(): Promise<PartnerType[]> {
  return getContent("partnerTypes");
}

export async function getPartnerType(slug: string): Promise<PartnerType | null> {
  return (await getPartnerTypes()).find((t) => t.slug === slug) ?? null;
}

export async function getPartnerLogos(): Promise<string[]> {
  return getContent("partnerLogos");
}

export async function getOpportunities(): Promise<Opportunity[]> {
  return getContent("opportunities");
}

/** Open jobs and internships only (closed ones stay in the admin). */
export async function getOpenJobs(): Promise<Job[]> {
  return (await getContent("jobs")).filter((j) => j.isOpen);
}

export async function getCareersIntro(): Promise<[string, string][]> {
  return getContent("careersIntro");
}

export async function getLegalPage(slug: LegalPage["slug"]): Promise<LegalPage | null> {
  return (await getContent("legalPages")).find((p) => p.slug === slug) ?? null;
}

export async function getBranches(): Promise<Branch[]> {
  return getContent("branches");
}

/** Published articles, newest first. */
export async function getInsights(): Promise<Insight[]> {
  return [...(await getContent("insights"))].sort((a, b) => b.date.localeCompare(a.date));
}
