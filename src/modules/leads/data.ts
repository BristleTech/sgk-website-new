/**
 * LEADS FOR THE ADMIN (server only): CRM list, one lead, dashboard numbers.
 * Every function checks the caller's permission first. Dates such as "today"
 * are Indian time (Asia/Kolkata), whatever the server's clock zone.
 */
import "server-only";
import { aliasedTable, and, asc, count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLog, leadNotes, leads, users } from "@/db/schema";
import { getProjects } from "@/lib/content";
import { can } from "@/modules/auth/permissions";
import { authorize, type Session } from "@/modules/auth/session";
import { isLeadSource, isLeadStage, OPEN_STAGES, type LeadSource } from "./constants";

export type LeadRow = {
  id: number;
  source: string;
  name: string;
  mobile: string;
  email: string | null;
  projectSlug: string | null;
  projectName: string | null;
  plotNo: number | null;
  stage: string;
  assignedTo: string | null;
  assigneeName: string | null;
  followUp: string | null;
  details: Record<string, string>;
  createdAt: Date;
};

export type LeadFilter = { q?: string; stage?: string; source?: string; mine?: boolean; sources?: LeadSource[] };

const IST_TODAY = sql`(now() at time zone 'Asia/Kolkata')::date`;
const istDay = (col: typeof leads.createdAt) => sql`(${col} at time zone 'Asia/Kolkata')::date`;

/** Strips characters with a meaning in LIKE patterns, so a search can't widen the query. */
const cleanSearch = (q: string) => q.replace(/[%_\\]/g, " ").trim().slice(0, 60);

async function projectNames(): Promise<Map<string, string>> {
  return new Map((await getProjects()).map((p) => [p.slug, p.name]));
}

const assignee = aliasedTable(users, "assignee");

function leadSelect() {
  return {
    id: leads.id,
    source: leads.source,
    name: leads.name,
    mobile: leads.mobile,
    email: leads.email,
    projectSlug: leads.projectSlug,
    plotNo: leads.plotNo,
    stage: leads.stage,
    assignedTo: leads.assignedTo,
    assigneeName: sql<string | null>`coalesce(nullif(${assignee.fullName}, ''), ${assignee.email})`,
    followUp: leads.followUp,
    details: leads.details,
    createdAt: leads.createdAt,
  };
}

/** Leads for the CRM or Enquiries page, newest first (at most 300). */
export async function listLeads(session: Session, f: LeadFilter, module: "crm" | "enquiries" = "crm"): Promise<LeadRow[]> {
  const auth = await authorize(module, "view");
  const db = getDb();
  if (!auth.ok || !db) return [];

  const where: SQL[] = [];
  if (f.sources?.length) where.push(inArray(leads.source, f.sources));
  if (f.source && isLeadSource(f.source)) where.push(eq(leads.source, f.source));
  if (f.stage === "open") where.push(inArray(leads.stage, OPEN_STAGES));
  else if (f.stage && isLeadStage(f.stage)) where.push(eq(leads.stage, f.stage));
  if (f.mine) where.push(eq(leads.assignedTo, session.userId));
  const term = cleanSearch(f.q ?? "");
  if (term) {
    const like = `%${term}%`;
    const ref = term.match(/^L-?(\d{4,9})$/i);
    const parts = [ilike(leads.name, like), ilike(leads.mobile, like), ilike(leads.email, like)];
    if (ref) parts.push(eq(leads.id, Number(ref[1]) - 1000));
    where.push(or(...parts)!);
  }

  const rows = await db
    .select(leadSelect())
    .from(leads)
    .leftJoin(assignee, eq(assignee.id, leads.assignedTo))
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(leads.createdAt))
    .limit(300);
  const names = await projectNames();
  return rows.map((r) => ({ ...r, projectName: r.projectSlug ? (names.get(r.projectSlug) ?? r.projectSlug) : null }));
}

export type LeadNote = { id: number; text: string; at: Date; by: string };
export type LeadHistory = { id: number; at: Date; by: string; summary: string };

/** One lead with its notes and change history, or null. */
export async function getLead(id: number): Promise<{ lead: LeadRow; notes: LeadNote[]; history: LeadHistory[] } | null> {
  const auth = await authorize("crm", "view");
  const db = getDb();
  if (!auth.ok || !db || !Number.isInteger(id) || id < 1) return null;

  const [row] = await db.select(leadSelect()).from(leads).leftJoin(assignee, eq(assignee.id, leads.assignedTo)).where(eq(leads.id, id));
  if (!row) return null;
  const who = sql<string>`coalesce(nullif(${users.fullName}, ''), ${users.email}, 'Website')`;
  const [notes, history] = await Promise.all([
    db
      .select({ id: leadNotes.id, text: leadNotes.text, at: leadNotes.createdAt, by: who })
      .from(leadNotes)
      .leftJoin(users, eq(users.id, leadNotes.authorId))
      .where(eq(leadNotes.leadId, id))
      .orderBy(desc(leadNotes.createdAt)),
    db
      .select({ id: auditLog.id, at: auditLog.at, by: who, summary: auditLog.summary })
      .from(auditLog)
      .leftJoin(users, eq(users.id, auditLog.actorId))
      .where(and(eq(auditLog.entity, "lead"), eq(auditLog.entityId, String(id))))
      .orderBy(desc(auditLog.at))
      .limit(50),
  ]);
  const names = await projectNames();
  return { lead: { ...row, projectName: row.projectSlug ? (names.get(row.projectSlug) ?? row.projectSlug) : null }, notes, history };
}

/** Staff a lead can be given to (Super admins and Sales). */
export async function assignableStaff(): Promise<{ id: string; name: string }[]> {
  const db = getDb();
  if (!db) return [];
  const rows = await db
    .select({ id: users.id, fullName: users.fullName, email: users.email })
    .from(users)
    .where(inArray(users.role, ["admin", "sales"]))
    .orderBy(asc(users.fullName));
  return rows.map((r) => ({ id: r.id, name: r.fullName || r.email }));
}

export type LeadStats = { newLeads: number; today: number; week: number; open: number; followUpsDue: number; mineOpen: number };

/** Numbers for the dashboard tiles, or null when the role can't see the CRM. */
export async function leadStats(session: Session): Promise<LeadStats | null> {
  const db = getDb();
  if (!db || !can(session.role, "crm", "view")) return null;
  const n = (cond: SQL | undefined) => sql<number>`count(*) filter (where ${cond})::int`;
  const [r] = await db
    .select({
      newLeads: n(eq(leads.stage, "New")),
      today: n(sql`${istDay(leads.createdAt)} = ${IST_TODAY}`),
      week: n(sql`${istDay(leads.createdAt)} > ${IST_TODAY} - 7`),
      open: n(inArray(leads.stage, OPEN_STAGES)),
      followUpsDue: n(and(inArray(leads.stage, OPEN_STAGES), sql`${leads.followUp} <= ${IST_TODAY}`)),
      mineOpen: n(and(inArray(leads.stage, OPEN_STAGES), eq(leads.assignedTo, session.userId))),
    })
    .from(leads);
  return r ?? null;
}

/** The newest leads (dashboard list). */
export async function newestLeads(session: Session, limit = 6): Promise<LeadRow[]> {
  if (!can(session.role, "crm", "view")) return [];
  return (await listLeads(session, {})).slice(0, limit);
}

/** Count of new enquiries, for the admin menu badge. */
export async function newEnquiryCount(): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  const [r] = await db.select({ n: count() }).from(leads).where(and(eq(leads.stage, "New"), inArray(leads.source, ["partner", "jd-jv", "investment"])));
  return r?.n ?? 0;
}

export type VisitRow = { id: number; name: string; date: string; slot: string; people: string; projectName: string | null; stage: string };

/** Site-visit bookings with a visit date from `from` to `to` (YYYY-MM-DD, both included), for the Visits calendar. */
export async function listVisits(from: string, to: string): Promise<VisitRow[]> {
  const auth = await authorize("crm", "view");
  const db = getDb();
  if (!auth.ok || !db || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return [];
  const day = sql<string>`${leads.details}->>'date'`;
  const rows = await db
    .select({ id: leads.id, name: leads.name, details: leads.details, projectSlug: leads.projectSlug, stage: leads.stage })
    .from(leads)
    .where(and(eq(leads.source, "visit"), sql`${day} >= ${from}`, sql`${day} <= ${to}`))
    .orderBy(asc(leads.id))
    .limit(1000);
  const names = await projectNames();
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    date: r.details.date ?? "",
    slot: r.details.slot ?? "",
    people: r.details.people ?? "",
    projectName: r.projectSlug ? (names.get(r.projectSlug) ?? r.projectSlug) : null,
    stage: r.stage,
  }));
}

/** Leads per day (Indian time) for the last `days` days, oldest first, including days with none. */
export async function leadsByDay(session: Session, days = 14): Promise<{ day: string; n: number }[]> {
  const db = getDb();
  if (!db || !can(session.role, "crm", "view")) return [];
  const d = istDay(leads.createdAt);
  const rows = await db
    .select({ day: sql<string>`to_char(${d}, 'YYYY-MM-DD')`, n: count() })
    .from(leads)
    .where(sql`${d} > ${IST_TODAY} - ${Math.trunc(days)}::int`)
    .groupBy(d);
  const byDay = new Map(rows.map((r) => [r.day, r.n]));
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return Array.from({ length: days }, (_, i) => {
    const t = new Date(`${today}T00:00:00Z`);
    t.setUTCDate(t.getUTCDate() - (days - 1 - i));
    const day = t.toISOString().slice(0, 10);
    return { day, n: byDay.get(day) ?? 0 };
  });
}

export type LastActivity = { by: string; at: Date; what: string };

/**
 * Who last worked on each lead, and when: the newest of its changes (stage,
 * salesperson, follow-up: the audit log) and its notes. Website form
 * submissions have no person, so a lead nobody has touched has no entry.
 */
export async function lastActivity(ids: number[]): Promise<Map<number, LastActivity>> {
  const auth = await authorize("crm", "view");
  const db = getDb();
  const out = new Map<number, LastActivity>();
  if (!auth.ok || !db || !ids.length) return out;
  const who = sql<string>`coalesce(nullif(${users.fullName}, ''), ${users.email}, 'A deleted user')`;
  const [changes, notes] = await Promise.all([
    db
      .selectDistinctOn([auditLog.entityId], { id: auditLog.entityId, at: auditLog.at, by: who, what: auditLog.summary })
      .from(auditLog)
      .leftJoin(users, eq(users.id, auditLog.actorId))
      .where(and(eq(auditLog.entity, "lead"), inArray(auditLog.entityId, ids.map(String))))
      .orderBy(auditLog.entityId, desc(auditLog.at)),
    db
      .selectDistinctOn([leadNotes.leadId], { id: leadNotes.leadId, at: leadNotes.createdAt, by: who })
      .from(leadNotes)
      .leftJoin(users, eq(users.id, leadNotes.authorId))
      .where(inArray(leadNotes.leadId, ids))
      .orderBy(leadNotes.leadId, desc(leadNotes.createdAt)),
  ]);
  for (const c of changes) out.set(Number(c.id), { by: c.by, at: c.at, what: c.what });
  for (const n of notes) {
    const had = out.get(n.id);
    if (!had || n.at > had.at) out.set(n.id, { by: n.by, at: n.at, what: "Added a note" });
  }
  return out;
}

export type SalesExtras = { unassigned: number; myUpdatesWeek: number };

/**
 * For a salesperson's dashboard: open leads nobody has been given yet, and how
 * many times this person updated a lead (a change or a note) in the last 7 days.
 */
export async function salesExtras(session: Session): Promise<SalesExtras> {
  const auth = await authorize("crm", "view");
  const db = getDb();
  if (!auth.ok || !db) return { unassigned: 0, myUpdatesWeek: 0 };
  const week = sql`now() - interval '7 days'`;
  const [[open], [changes], [notes]] = await Promise.all([
    db
      .select({ n: count() })
      .from(leads)
      .where(and(sql`${leads.assignedTo} is null`, inArray(leads.stage, OPEN_STAGES))),
    db
      .select({ n: count() })
      .from(auditLog)
      .where(and(eq(auditLog.entity, "lead"), eq(auditLog.actorId, session.userId), sql`${auditLog.at} > ${week}`)),
    db
      .select({ n: count() })
      .from(leadNotes)
      .where(and(eq(leadNotes.authorId, session.userId), sql`${leadNotes.createdAt} > ${week}`)),
  ]);
  return { unassigned: open?.n ?? 0, myUpdatesWeek: (changes?.n ?? 0) + (notes?.n ?? 0) };
}
