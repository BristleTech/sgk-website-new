/**
 * PROJECTS AND PLOTS FOR THE ADMIN (server only), including hidden projects.
 * Every function checks the caller's permission first.
 */
import "server-only";
import { asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { plots, projects, siteContent } from "@/db/schema";
import { CONTENT, type ContentKey } from "@/lib/content/keys";
import type { Json } from "@/lib/content/shape";
import type { Module } from "@/modules/auth/permissions";
import { authorize } from "@/modules/auth/session";
import type { Landmark, Plot, Project, PublicPlot } from "@/types/content";

export type ProjectListRow = { id: string; slug: string; name: string; status: string; city: string; published: boolean; sortOrder: number; plots: number; available: number; hold: number; sold: number; updatedAt: Date };

export async function listProjectsAdmin(module: Module = "projects"): Promise<ProjectListRow[]> {
  const auth = await authorize(module, "view");
  const db = getDb();
  if (!auth.ok || !db) return [];
  const rows = await db
    .select({
      id: projects.id,
      slug: projects.slug,
      data: projects.data,
      published: projects.published,
      sortOrder: projects.sortOrder,
      updatedAt: projects.updatedAt,
      plots: count(plots.no),
      available: sql<number>`count(*) filter (where ${plots.status} = 'available')::int`,
      hold: sql<number>`count(*) filter (where ${plots.status} = 'hold')::int`,
      sold: sql<number>`count(*) filter (where ${plots.status} = 'sold')::int`,
    })
    .from(projects)
    .leftJoin(plots, eq(plots.projectId, projects.id))
    .groupBy(projects.id)
    .orderBy(asc(projects.sortOrder), asc(projects.slug));
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.data.name,
    status: r.data.status,
    city: r.data.city,
    published: r.published,
    sortOrder: r.sortOrder,
    plots: r.plots,
    available: r.plots ? r.available : 0,
    hold: r.plots ? r.hold : 0,
    sold: r.plots ? r.sold : 0,
    updatedAt: r.updatedAt,
  }));
}

/** The project the admin opens by default (Plots, Pricing, Media, ...): the first by order. */
export async function firstProjectId(): Promise<string> {
  const db = getDb();
  if (!db) return "p1";
  const [r] = await db.select({ id: projects.id }).from(projects).orderBy(asc(projects.sortOrder), asc(projects.slug)).limit(1);
  return r?.id ?? "p1";
}

export type ProjectEdit = { id: string; slug: string; sortOrder: number; published: boolean; data: Project; landmarks: Landmark[] };

export async function getProjectAdmin(id: string): Promise<ProjectEdit | null> {
  const auth = await authorize("projects", "view");
  const db = getDb();
  if (!auth.ok || !db) return null;
  const [r] = await db.select().from(projects).where(eq(projects.id, id));
  return r ? { id: r.id, slug: r.slug, sortOrder: r.sortOrder, published: r.published, data: r.data, landmarks: r.landmarks } : null;
}

/** What the scene studio needs: the project's name, address, published flag and pins, plus plot statuses. */
export async function getStudioData(id: string) {
  const auth = await authorize("studio", "view");
  const db = getDb();
  if (!auth.ok || !db) return null;
  const [r] = await db.select({ slug: projects.slug, published: projects.published, data: projects.data, landmarks: projects.landmarks }).from(projects).where(eq(projects.id, id));
  if (!r) return null;
  const rows = await db.select({ no: plots.no, status: plots.status }).from(plots).where(eq(plots.projectId, id)).orderBy(asc(plots.no));
  return { slug: r.slug, name: r.data.name, published: r.published, landmarks: r.landmarks, plots: rows as PublicPlot[] };
}

export async function listPlotsAdmin(projectId: string, module: Module = "plots"): Promise<Plot[]> {
  const auth = await authorize(module, "view");
  const db = getDb();
  if (!auth.ok || !db) return [];
  const rows = await db.select().from(plots).where(eq(plots.projectId, projectId)).orderBy(asc(plots.no));
  return rows.map((p) => ({
    projectId: p.projectId,
    no: p.no,
    status: p.status as Plot["status"],
    facing: p.facing as Plot["facing"],
    width: p.width,
    depth: p.depth,
    sqft: p.sqft,
    roadWidth: p.roadWidth as Plot["roadWidth"],
    corner: p.corner,
    park: p.park,
    ratePerSqft: p.ratePerSqft,
    price: p.price,
  }));
}

/** A content key for the editor: the saved value (or the sample), and when it was last saved. */
export async function getContentForEdit(key: ContentKey): Promise<{ value: Json; saved: boolean; updatedAt: Date | null }> {
  const sample = CONTENT[key].sample as unknown as Json;
  const auth = await authorize(CONTENT[key].module, "view");
  const db = getDb();
  if (!auth.ok || !db) return { value: sample, saved: false, updatedAt: null };
  const [row] = await db.select({ data: siteContent.data, updatedAt: siteContent.updatedAt }).from(siteContent).where(eq(siteContent.key, key));
  return row ? { value: row.data as Json, saved: true, updatedAt: row.updatedAt } : { value: sample, saved: false, updatedAt: null };
}

export type HeldPlot = { projectId: string; projectName: string; no: number; status: string; price: number; updatedAt: Date };

/** Plots on hold, newest change first (the CRM's Plots on hold tab). */
export async function listHeldPlots(): Promise<HeldPlot[]> {
  const auth = await authorize("crm", "view");
  const db = getDb();
  if (!auth.ok || !db) return [];
  const rows = await db
    .select({ projectId: plots.projectId, data: projects.data, no: plots.no, status: plots.status, price: plots.price, updatedAt: plots.updatedAt })
    .from(plots)
    .innerJoin(projects, eq(projects.id, plots.projectId))
    .where(inArray(plots.status, ["hold"]))
    .orderBy(desc(plots.updatedAt))
    .limit(500);
  return rows.map((r) => ({ projectId: r.projectId, projectName: r.data.name, no: r.no, status: r.status, price: r.price, updatedAt: r.updatedAt }));
}
