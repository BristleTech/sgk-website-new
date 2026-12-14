// The single place pages get content from.
//
// Today every function reads the typed sample data in src/data. When Supabase is
// connected, change the body of each function to query the database (see
// src/lib/supabase/server.ts). Pages and components do not need to change,
// because the return types stay the same.
import "server-only";
import { aboutPages, branches, careersIntro, insights, jobs, legalPages, mdNote, opportunities, partnerLogos, partnerTypes } from "@/data/company";
import { faqs } from "@/data/faqs";
import { homeContent } from "@/data/home";
import { landmarks } from "@/data/landmarks";
import { plots, projects } from "@/data/projects";
import { siteSettings } from "@/data/site";
import { testimonials } from "@/data/testimonials";
import { areaRates, areaRateSources, calcSettings, visitSlots } from "@/data/tools";
import type {
  AboutPage,
  Branch,
  Insight,
  Job,
  LegalPage,
  MdNote,
  Opportunity,
  PartnerType,
  AreaRate,
  AreaRateSources,
  CalcSettings,
  VisitSlots,
  Faq,
  HomeContent,
  Landmark,
  Plot,
  PlotStatus,
  Project,
  ProjectSummary,
  PublicPlot,
  SiteSettings,
  Testimonial,
} from "@/types/content";

export async function getSiteSettings(): Promise<SiteSettings> {
  return siteSettings;
}

export async function getHomeContent(): Promise<HomeContent> {
  return homeContent;
}

function summarise(project: Project): ProjectSummary {
  const own = plots.filter((p) => p.projectId === project.id);
  return {
    ...project,
    totalPlots: own.length,
    availablePlots: own.filter((p) => p.status === "available").length,
    fromRatePerSqft: own.length ? Math.min(...own.map((p) => p.ratePerSqft)) : null,
  };
}

/** Published projects in display order, with plot counts and the lowest rate. */
export async function getProjects(): Promise<ProjectSummary[]> {
  return [...projects].sort((a, b) => a.sortOrder - b.sortOrder).map(summarise);
}

export async function getProjectBySlug(slug: string): Promise<ProjectSummary | null> {
  const project = projects.find((p) => p.slug === slug);
  return project ? summarise(project) : null;
}

export async function getFeaturedProject(): Promise<ProjectSummary | null> {
  const list = await getProjects();
  return list.find((p) => p.isFeatured) ?? null;
}

export async function getPlots(projectId: string): Promise<Plot[]> {
  return plots.filter((p) => p.projectId === projectId);
}

/** Every plot of every project (the projects list uses it for the price and size filters). */
export async function getAllPlots(): Promise<Plot[]> {
  return plots;
}

/**
 * Plots as a signed-out visitor may see them: number and status only.
 * The layout explorer receives only this, so prices never reach the browser.
 */
export async function getPublicPlots(projectId: string): Promise<PublicPlot[]> {
  return plots.filter((p) => p.projectId === projectId).map(({ no, status }) => ({ no, status }));
}

/** How many plots of a project have each status. */
export async function getPlotStatusCounts(projectId: string): Promise<Record<PlotStatus, number>> {
  const counts: Record<PlotStatus, number> = { available: 0, hold: 0, booked: 0, sold: 0 };
  for (const p of plots) if (p.projectId === projectId) counts[p.status]++;
  return counts;
}

/** The smallest plot size (sq ft) in a project, or null when it has no plots yet. */
export async function getSmallestPlotSqft(projectId: string): Promise<number | null> {
  const own = plots.filter((p) => p.projectId === projectId);
  return own.length ? Math.min(...own.map((p) => p.sqft)) : null;
}

export async function getLandmarks(projectId: string): Promise<Landmark[]> {
  return landmarks[projectId] ?? [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return testimonials;
}

export async function getFaqs(options: { homeOnly?: boolean } = {}): Promise<Faq[]> {
  return options.homeOnly ? faqs.filter((f) => f.showOnHome) : faqs;
}

export async function getCalcSettings(): Promise<CalcSettings> {
  return calcSettings;
}

export async function getAreaRates(): Promise<{ rates: AreaRate[]; sources: AreaRateSources }> {
  return { rates: areaRates, sources: areaRateSources };
}

export async function getVisitSlots(): Promise<VisitSlots> {
  return visitSlots;
}

export async function getAboutPages(): Promise<AboutPage[]> {
  return aboutPages;
}

export async function getMdNote(): Promise<MdNote> {
  return mdNote;
}

export async function getPartnerTypes(): Promise<PartnerType[]> {
  return partnerTypes;
}

export async function getPartnerType(slug: string): Promise<PartnerType | null> {
  return partnerTypes.find((t) => t.slug === slug) ?? null;
}

export async function getPartnerLogos(): Promise<string[]> {
  return partnerLogos;
}

export async function getOpportunities(): Promise<Opportunity[]> {
  return opportunities;
}

/** Open jobs and internships only (closed ones stay in the admin). */
export async function getOpenJobs(): Promise<Job[]> {
  return jobs.filter((j) => j.isOpen);
}

export async function getCareersIntro(): Promise<[string, string][]> {
  return careersIntro;
}

export async function getLegalPage(slug: LegalPage["slug"]): Promise<LegalPage | null> {
  return legalPages.find((p) => p.slug === slug) ?? null;
}

export async function getBranches(): Promise<Branch[]> {
  return branches;
}

/** Published articles, newest first. */
export async function getInsights(): Promise<Insight[]> {
  return [...insights].sort((a, b) => b.date.localeCompare(a.date));
}
