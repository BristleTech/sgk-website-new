// The single place pages get content from.
//
// Today every function reads the typed sample data in src/data. When Supabase is
// connected, change the body of each function to query the database (see
// src/lib/supabase/server.ts). Pages and components do not need to change,
// because the return types stay the same.
import "server-only";
import { faqs } from "@/data/faqs";
import { homeContent } from "@/data/home";
import { plots, projects } from "@/data/projects";
import { siteSettings } from "@/data/site";
import { testimonials } from "@/data/testimonials";
import type { Faq, HomeContent, Plot, Project, ProjectSummary, SiteSettings, Testimonial } from "@/types/content";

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

export async function getTestimonials(): Promise<Testimonial[]> {
  return testimonials;
}

export async function getFaqs(options: { homeOnly?: boolean } = {}): Promise<Faq[]> {
  return options.homeOnly ? faqs.filter((f) => f.showOnHome) : faqs;
}
