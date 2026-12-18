"use server";

/**
 * PROJECT, PLOT AND PRICE ACTIONS (staff). Permissions:
 *   createProject, saveProject, deleteProject   Projects: edit
 *   setPlotStatus                               Plots: status (Sales can do this)
 *   savePlot, addPlot, deletePlot               Plots: edit
 *   setPlotRates                                Pricing: edit
 *   saveLandmarks                               3D studio: edit (the scene studio)
 * Price is always rate per sq ft × sq ft. Every change is in the audit log and
 * refreshes the website.
 */
import { and, eq, inArray, max, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, plots, projects } from "@/db/schema";
import { FACINGS, PLOT_STATUSES, PROJECT_RULES, ROAD_WIDTHS } from "@/lib/content/editor-options";
import { checkShape, type Json } from "@/lib/content/shape";
import { logAudit } from "@/modules/admin/audit";
import { NOT_SET_UP } from "@/modules/auth/config";
import { can } from "@/modules/auth/permissions";
import { authorize } from "@/modules/auth/session";
import { canMoveStatus } from "@/lib/plot-status";
import type { Landmark, Project } from "@/types/content";
import { refreshWebsite } from "@/modules/content/refresh";
import { newProjectData, PROJECT_TEMPLATE } from "@/modules/content/templates";

export type ActionResult = { ok: true; message: string; id?: string } | { ok: false; error: string };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/* ---------- Projects ---------- */

export async function createProject(rawName: string): Promise<ActionResult> {
  const auth = await authorize("projects", "edit");
  if (!auth.ok) return auth;
  const name = String(rawName ?? "").trim().slice(0, 120);
  const slug = slugify(name);
  if (!name || !slug) return { ok: false, error: "Enter the project's name." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };

  const [taken] = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, slug));
  if (taken) return { ok: false, error: "A project with this name already exists." };
  const [top] = await db.select({ n: max(projects.sortOrder) }).from(projects);
  const sortOrder = (top?.n ?? 0) + 1;
  // New projects start hidden, so they can be filled in before visitors see them.
  await db.insert(projects).values({ id: slug, slug, sortOrder, published: false, data: newProjectData(slug, slug, name, sortOrder), landmarks: [] });
  await logAudit(db, auth.session.userId, "project", slug, `Created project ${name} (hidden)`);
  refreshWebsite();
  return { ok: true, message: "Project created. Fill it in, then tick Published.", id: slug };
}

export async function saveProject(id: string, input: { slug: string; sortOrder: number; published: boolean; data: Json }): Promise<ActionResult> {
  const auth = await authorize("projects", "edit");
  if (!auth.ok) return auth;
  const slug = String(input.slug ?? "").trim();
  const sortOrder = Number(input.sortOrder);
  if (!SLUG.test(slug)) return { ok: false, error: "The web address may only use small letters, numbers and dashes." };
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 10_000) return { ok: false, error: "Order must be a whole number." };
  if (JSON.stringify(input.data ?? null).length > 1_000_000) return { ok: false, error: "This project is too large to save." };
  const problem = checkShape(input.data, PROJECT_TEMPLATE, PROJECT_RULES.choices);
  if (problem) return { ok: false, error: problem };
  const extra = checkProjectExtras(input.data as unknown as Partial<Project>);
  if (extra) return { ok: false, error: extra };

  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [before] = await db.select({ slug: projects.slug, published: projects.published }).from(projects).where(eq(projects.id, id));
  if (!before) return { ok: false, error: "That project no longer exists." };
  if (slug !== before.slug) {
    const [taken] = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, slug));
    if (taken) return { ok: false, error: "Another project already uses this web address." };
  }

  const data = { ...(input.data as unknown as Project), id, slug, sortOrder };
  await db.transaction(async (tx) => {
    await tx
      .update(projects)
      .set({ slug, sortOrder, published: !!input.published, data, updatedAt: new Date() })
      .where(eq(projects.id, id));
    // Keep leads pointing at the project after its address changes.
    if (slug !== before.slug) await tx.update(leads).set({ projectSlug: slug }).where(eq(leads.projectSlug, before.slug));
  });
  const notes = [slug !== before.slug ? `address ${before.slug} to ${slug}` : "", before.published !== !!input.published ? (input.published ? "published" : "hidden") : ""].filter(Boolean);
  await logAudit(db, auth.session.userId, "project", id, `Saved project ${data.name}${notes.length ? ` (${notes.join(", ")})` : ""}`);
  refreshWebsite();
  return { ok: true, message: input.published ? "Saved. The website shows the change now." : "Saved. The project is hidden from the website." };
}

/* ---------- Scene studio: pins on the website's aerial picture ---------- */

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const inRange = (v: unknown, lo: number, hi: number) => v !== undefined && v !== null && v !== "" && Number.isFinite(Number(v)) && Number(v) >= lo && Number(v) <= hi;

/** Replaces a project's landmark pins. Each pin is checked and rebuilt, so nothing else is stored. */
export async function saveLandmarks(projectId: string, input: Landmark[]): Promise<ActionResult> {
  const auth = await authorize("studio", "edit");
  if (!auth.ok) return auth;
  if (!Array.isArray(input)) return { ok: false, error: "Nothing to save." };
  if (input.length > 30) return { ok: false, error: "Use at most 30 pins, so the picture stays readable." };
  const clean: Landmark[] = [];
  for (const [i, l] of input.entries()) {
    const name = text(l?.name, 60);
    const label = name || `Pin ${i + 1}`;
    if (!name) return { ok: false, error: `${label}: enter a name.` };
    const icon = text(l.icon, 8) || "📍";
    const pin: Landmark = { name, icon };
    if (l.type === "amenity") {
      pin.type = "amenity";
      const note = text(l.note, 60);
      if (note) pin.note = note;
    } else {
      if (!inRange(l.km, 0, 1000)) return { ok: false, error: `${label}: enter the distance in km (0 to 1000).` };
      if (!inRange(l.min, 0, 1000)) return { ok: false, error: `${label}: enter the drive time in minutes (0 to 1000).` };
      pin.km = Math.round(Number(l.km) * 10) / 10;
      pin.min = Math.round(Number(l.min));
    }
    if (l.type === "amenity" && l.anchor === "park") pin.anchor = "park";
    else {
      if (!inRange(l.x, 0, 100) || !inRange(l.y, 0, 100)) return { ok: false, error: `${label}: drag the pin onto the picture.` };
      pin.x = Math.round(Number(l.x) * 10) / 10;
      pin.y = Math.round(Number(l.y) * 10) / 10;
    }
    clean.push(pin);
  }
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [row] = await db.update(projects).set({ landmarks: clean, updatedAt: new Date() }).where(eq(projects.id, projectId)).returning({ published: projects.published });
  if (!row) return { ok: false, error: "That project no longer exists." };
  await logAudit(db, auth.session.userId, "project", projectId, `Saved the scene (${clean.length} pin${clean.length === 1 ? "" : "s"})`);
  refreshWebsite();
  return { ok: true, message: row.published ? "Saved. The website's layout page shows it now." : "Saved. It shows on the website once the project is published." };
}

/** The Basics and SEO fields the shape check can't judge. */
function checkProjectExtras(d: Partial<Project>): string | null {
  if (!String(d.name ?? "").trim()) return "Enter the project's name.";
  if (d.pincode && !/^\d{6}$/.test(d.pincode)) return "Pincode must be 6 digits, or left empty.";
  for (const [label, v] of [
    ["Launch", d.launch],
    ["Possession", d.possession],
  ] as const)
    if (v && !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) return `${label} must be a month, or left empty.`;
  if (d.website?.trim() && !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(d.website.trim())) return "Project website must be a full link starting with https://, or left empty.";
  if (!(Number(d.acres) >= 0)) return "Acres can't be negative.";
  if (d.lat || d.lng) {
    if (!(Math.abs(Number(d.lat)) <= 90 && Math.abs(Number(d.lng)) <= 180)) return "The map pin's lat or lng is out of range.";
  }
  // Gallery pictures must be ours (/img, /media) or a YouTube thumbnail, so the project page can always show them.
  for (const g of d.gallery ?? []) {
    const okSrc = /^\/(img|media)\/[\w.-]+$/.test(g.src) || /^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/\w+\.jpg$/.test(g.src);
    if (!g.caption.trim() || g.caption.length > 120) return "Every gallery item needs a caption (up to 120 letters).";
    if (!okSrc) return `Gallery "${g.caption}": upload the picture or choose one from the list.`;
    if (g.type === "youtube" && !/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(g.url)) return `Gallery "${g.caption}": the YouTube link isn't valid.`;
  }
  if (d.seo && (d.seo.title.length > 120 || d.seo.description.length > 320)) return "The meta title or description is too long.";
  return null;
}

/** Publish or unpublish a project (the editor's header button); nothing else changes. */
export async function setProjectPublished(id: string, published: boolean): Promise<ActionResult> {
  const auth = await authorize("projects", "edit");
  if (!auth.ok) return auth;
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [p] = await db.update(projects).set({ published: !!published, updatedAt: new Date() }).where(eq(projects.id, id)).returning({ data: projects.data });
  if (!p) return { ok: false, error: "That project no longer exists." };
  await logAudit(db, auth.session.userId, "project", id, `${published ? "Published" : "Unpublished"} project ${p.data.name}`);
  refreshWebsite();
  return { ok: true, message: published ? "Published. The website shows the project now." : "Unpublished. The project is hidden from the website." };
}

export async function deleteProject(id: string, confirmName: string): Promise<ActionResult> {
  const auth = await authorize("projects", "edit");
  if (!auth.ok) return auth;
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [p] = await db.select({ data: projects.data }).from(projects).where(eq(projects.id, id));
  if (!p) return { ok: false, error: "That project no longer exists." };
  if (String(confirmName ?? "").trim() !== p.data.name) return { ok: false, error: "Type the project's name exactly to delete it." };
  await db.delete(projects).where(eq(projects.id, id));
  await logAudit(db, auth.session.userId, "project", id, `Deleted project ${p.data.name} and its plots`);
  refreshWebsite();
  return { ok: true, message: "Project deleted." };
}

/* ---------- Plots ---------- */

type PlotInput = { facing: string; width: number; depth: number; roadWidth: number; corner: boolean; park: boolean; status: string };

function checkPlot(p: PlotInput): string | null {
  if (!FACINGS.includes(p.facing as (typeof FACINGS)[number])) return "Pick a facing.";
  if (!PLOT_STATUSES.includes(p.status as (typeof PLOT_STATUSES)[number])) return "Pick a status.";
  if (!ROAD_WIDTHS.includes(Number(p.roadWidth) as 30 | 40)) return "Road width must be 30 or 40 ft.";
  for (const [label, v] of [
    ["Width", p.width],
    ["Depth", p.depth],
  ] as const)
    if (!Number.isFinite(Number(v)) || Number(v) <= 0 || Number(v) > 2000) return `${label} must be a number of feet.`;
  return null;
}

const validNo = (no: unknown): no is number => Number.isInteger(no) && (no as number) > 0 && (no as number) < 100_000;

export async function setPlotStatus(projectId: string, no: number, status: string): Promise<ActionResult> {
  const auth = await authorize("plots", "status");
  if (!auth.ok) return auth;
  if (!validNo(no) || !PLOT_STATUSES.includes(status as (typeof PLOT_STATUSES)[number])) return { ok: false, error: "That change isn't valid." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [before] = await db.select({ status: plots.status }).from(plots).where(and(eq(plots.projectId, projectId), eq(plots.no, no)));
  if (!before) return { ok: false, error: "That plot no longer exists." };
  if (before.status === status) return { ok: true, message: "Nothing changed." };
  if (!can(auth.session.role, "plots", "edit") && !canMoveStatus(before.status, status))
    return { ok: false, error: `A ${before.status} plot can't move to ${status}.` };
  await db.update(plots).set({ status, updatedAt: new Date() }).where(and(eq(plots.projectId, projectId), eq(plots.no, no)));
  await logAudit(db, auth.session.userId, "plot", `${projectId}#${no}`, `Plot ${no}: ${before.status} to ${status}`);
  refreshWebsite();
  return { ok: true, message: `Plot ${no} is now ${status === "hold" ? "on hold" : status}.` };
}

export async function savePlot(projectId: string, no: number, input: PlotInput): Promise<ActionResult> {
  const auth = await authorize("plots", "edit");
  if (!auth.ok) return auth;
  const problem = validNo(no) ? checkPlot(input) : "That plot isn't valid.";
  if (problem) return { ok: false, error: problem };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [before] = await db.select({ rate: plots.ratePerSqft }).from(plots).where(and(eq(plots.projectId, projectId), eq(plots.no, no)));
  if (!before) return { ok: false, error: "That plot no longer exists." };
  const width = Number(input.width);
  const depth = Number(input.depth);
  const sqft = Math.round(width * depth);
  await db
    .update(plots)
    .set({ facing: input.facing, width, depth, sqft, roadWidth: Number(input.roadWidth), corner: !!input.corner, park: !!input.park, status: input.status, price: before.rate * sqft, updatedAt: new Date() })
    .where(and(eq(plots.projectId, projectId), eq(plots.no, no)));
  await logAudit(db, auth.session.userId, "plot", `${projectId}#${no}`, `Plot ${no} edited: ${width}×${depth} ft, ${input.facing}, ${input.status}`);
  refreshWebsite();
  return { ok: true, message: `Plot ${no} saved.` };
}

export async function addPlot(projectId: string, no: number, input: PlotInput & { ratePerSqft: number }): Promise<ActionResult> {
  const auth = await authorize("plots", "edit");
  if (!auth.ok) return auth;
  const problem = validNo(no) ? checkPlot(input) : "Plot number must be a whole number above 0.";
  if (problem) return { ok: false, error: problem };
  const rate = Math.round(Number(input.ratePerSqft) || 0);
  if (rate < 0 || rate > 1_000_000) return { ok: false, error: "Enter a valid rate." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [project] = await db.select({ id: projects.id }).from(projects).where(eq(projects.id, projectId));
  if (!project) return { ok: false, error: "That project no longer exists." };
  const [exists] = await db.select({ no: plots.no }).from(plots).where(and(eq(plots.projectId, projectId), eq(plots.no, no)));
  if (exists) return { ok: false, error: `Plot ${no} already exists.` };
  const width = Number(input.width);
  const depth = Number(input.depth);
  const sqft = Math.round(width * depth);
  await db.insert(plots).values({ projectId, no, status: input.status, facing: input.facing, width, depth, sqft, roadWidth: Number(input.roadWidth), corner: !!input.corner, park: !!input.park, ratePerSqft: rate, price: rate * sqft });
  await logAudit(db, auth.session.userId, "plot", `${projectId}#${no}`, `Added plot ${no} (${width}×${depth} ft)`);
  refreshWebsite();
  return { ok: true, message: `Plot ${no} added.` };
}

export async function deletePlot(projectId: string, no: number): Promise<ActionResult> {
  const auth = await authorize("plots", "edit");
  if (!auth.ok) return auth;
  if (!validNo(no)) return { ok: false, error: "That plot isn't valid." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const gone = await db.delete(plots).where(and(eq(plots.projectId, projectId), eq(plots.no, no))).returning({ no: plots.no });
  if (!gone.length) return { ok: false, error: "That plot no longer exists." };
  await logAudit(db, auth.session.userId, "plot", `${projectId}#${no}`, `Deleted plot ${no}`);
  refreshWebsite();
  return { ok: true, message: `Plot ${no} deleted.` };
}

/**
 * Bulk edit from the plot editor: the same facing, rate or status for many plots.
 *   facing needs Plots: edit, rate needs Pricing: edit, status needs Plots: status.
 * A role with Plots: status only must follow the status rules (STATUS_MOVES);
 * plots that can't move are skipped and counted.
 */
export async function bulkEditPlots(projectId: string, nos: number[], change: { facing?: string; rate?: number; status?: string }): Promise<ActionResult> {
  if (!Array.isArray(nos) || !nos.length || nos.length > 5000 || !nos.every(validNo)) return { ok: false, error: "Select some plots first." };
  const { facing, status } = change;
  const rate = change.rate === undefined ? undefined : Math.round(Number(change.rate));
  if (!facing && rate === undefined && !status) return { ok: true, message: "Nothing to change." };
  if (facing && !FACINGS.includes(facing as (typeof FACINGS)[number])) return { ok: false, error: "Pick a facing." };
  if (status && !PLOT_STATUSES.includes(status as (typeof PLOT_STATUSES)[number])) return { ok: false, error: "Pick a status." };
  if (rate !== undefined && (!Number.isFinite(rate) || rate < 0 || rate > 1_000_000)) return { ok: false, error: "Enter a valid rate." };

  const need = [facing ? (["plots", "edit"] as const) : null, rate !== undefined ? (["pricing", "edit"] as const) : null, status ? (["plots", "status"] as const) : null];
  let session = null;
  for (const n of need) {
    if (!n) continue;
    const auth = await authorize(n[0], n[1]);
    if (!auth.ok) return auth;
    session = auth.session;
  }
  if (!session) return { ok: false, error: "Not allowed." };
  const fullPlots = can(session.role, "plots", "edit");

  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const rows = await db.select({ no: plots.no, status: plots.status }).from(plots).where(and(eq(plots.projectId, projectId), inArray(plots.no, nos)));
  let skipped = 0;
  await db.transaction(async (tx) => {
    for (const r of rows) {
      const set: Partial<typeof plots.$inferInsert> = {};
      if (facing) set.facing = facing;
      if (rate !== undefined) set.ratePerSqft = rate;
      if (status && status !== r.status) {
        if (fullPlots || canMoveStatus(r.status, status)) set.status = status;
        else skipped++;
      }
      if (!Object.keys(set).length) continue;
      await tx
        .update(plots)
        .set({ ...set, ...(rate !== undefined ? { price: sql`${rate} * ${plots.sqft}` } : {}), updatedAt: new Date() })
        .where(and(eq(plots.projectId, projectId), eq(plots.no, r.no)));
    }
  });
  const what = [facing ? `facing ${facing}` : "", rate !== undefined ? `rate ${rate}/sqft` : "", status ? `status ${status}` : ""].filter(Boolean).join(", ");
  await logAudit(db, session.userId, "plot", projectId, `Bulk edit of ${rows.length} plots: ${what}${skipped ? ` (${skipped} skipped)` : ""}`);
  refreshWebsite();
  return {
    ok: true,
    message: `Updated ${rows.length - skipped} of ${rows.length} plots.${skipped ? ` ${skipped} skipped because that status move isn't allowed.` : ""}`,
  };
}

/* ---------- Pricing ---------- */

/** Sets the rate per sq ft of several plots at once; prices follow. */
export async function setPlotRates(projectId: string, changes: { no: number; rate: number }[]): Promise<ActionResult> {
  const auth = await authorize("pricing", "edit");
  if (!auth.ok) return auth;
  if (!Array.isArray(changes) || !changes.length) return { ok: true, message: "Nothing changed." };
  if (changes.length > 5000) return { ok: false, error: "Too many changes at once." };
  for (const c of changes) {
    if (!validNo(c?.no) || !Number.isFinite(Number(c.rate)) || Number(c.rate) < 0 || Number(c.rate) > 1_000_000)
      return { ok: false, error: `Plot ${c?.no ?? "?"}: enter a valid rate.` };
  }
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  await db.transaction(async (tx) => {
    for (const c of changes) {
      const rate = Math.round(Number(c.rate));
      await tx
        .update(plots)
        .set({ ratePerSqft: rate, price: sql`${rate} * ${plots.sqft}`, updatedAt: new Date() })
        .where(and(eq(plots.projectId, projectId), eq(plots.no, c.no)));
    }
  });
  await logAudit(db, auth.session.userId, "pricing", projectId, `Changed the rate of ${changes.length} plot${changes.length === 1 ? "" : "s"}`);
  refreshWebsite();
  return { ok: true, message: `Saved ${changes.length} rate${changes.length === 1 ? "" : "s"}. Prices updated.` };
}
