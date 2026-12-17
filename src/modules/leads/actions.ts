"use server";

/**
 * CRM ACTIONS (staff). Each one checks the caller's permission on the server:
 *   updateLead      stage, assigned person and follow-up date  (CRM: edit)
 *   addLeadNote     a note on the lead                          (CRM: edit)
 *   setLeadStage    stage only, from the Enquiries page         (Enquiries: status, or CRM: edit)
 *   addLeadByStaff  a lead typed in from the CRM's "New lead"   (CRM: edit)
 *   logWhatsAppReply  note "WhatsApp reply opened" when staff press Reply on WhatsApp (CRM: edit)
 * Every change is written to the audit log.
 */
import { and, desc, eq, gt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { leadNotes, leads, users } from "@/db/schema";
import { logAudit } from "@/modules/admin/audit";
import { NOT_SET_UP } from "@/modules/auth/config";
import { can } from "@/modules/auth/permissions";
import { authorize, getSession } from "@/modules/auth/session";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { getProjects } from "@/lib/content";
import { isLeadSource, isLeadStage } from "./constants";

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validId = (id: unknown): id is number => Number.isInteger(id) && (id as number) > 0;

function refresh(id: number) {
  revalidatePath(`/admin/crm/${id}`);
  revalidatePath("/admin/crm");
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
}

export async function updateLead(id: number, input: { stage: string; assignedTo: string; followUp: string }): Promise<ActionResult> {
  const auth = await authorize("crm", "edit");
  if (!auth.ok) return auth;
  if (!validId(id) || !isLeadStage(input.stage)) return { ok: false, error: "That change isn't valid." };
  const assignedTo = input.assignedTo ? String(input.assignedTo) : null;
  if (assignedTo && !UUID.test(assignedTo)) return { ok: false, error: "That change isn't valid." };
  const followUp = input.followUp ? String(input.followUp) : null;
  if (followUp && !/^\d{4}-\d{2}-\d{2}$/.test(followUp)) return { ok: false, error: "Pick a valid follow-up date." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };

  const [before] = await db.select({ stage: leads.stage, assignedTo: leads.assignedTo, followUp: leads.followUp }).from(leads).where(eq(leads.id, id));
  if (!before) return { ok: false, error: "That lead no longer exists." };
  let assigneeName = "nobody";
  if (assignedTo) {
    const [u] = await db.select({ role: users.role, name: users.fullName, email: users.email }).from(users).where(eq(users.id, assignedTo));
    if (!u || (u.role !== "admin" && u.role !== "sales")) return { ok: false, error: "Leads can only be given to Sales or a Super admin." };
    assigneeName = u.name || u.email;
  }

  const changes: string[] = [];
  if (before.stage !== input.stage) changes.push(`Stage ${before.stage} to ${input.stage}`);
  if (before.assignedTo !== assignedTo) changes.push(`Given to ${assigneeName}`);
  if (before.followUp !== followUp) changes.push(followUp ? `Follow-up on ${followUp}` : "Follow-up cleared");
  if (!changes.length) return { ok: true, message: "Nothing changed." };

  await db.update(leads).set({ stage: input.stage, assignedTo, followUp, updatedAt: new Date() }).where(eq(leads.id, id));
  await logAudit(db, auth.session.userId, "lead", id, changes.join(" · "));
  refresh(id);
  return { ok: true, message: "Saved." };
}

export async function addLeadNote(id: number, rawText: string): Promise<ActionResult> {
  const auth = await authorize("crm", "edit");
  if (!auth.ok) return auth;
  const text = String(rawText ?? "").trim().slice(0, 2000);
  if (!validId(id) || !text) return { ok: false, error: "Write a note first." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [lead] = await db.select({ id: leads.id }).from(leads).where(eq(leads.id, id));
  if (!lead) return { ok: false, error: "That lead no longer exists." };
  await db.insert(leadNotes).values({ leadId: id, authorId: auth.session.userId, text });
  await db.update(leads).set({ updatedAt: new Date() }).where(eq(leads.id, id));
  refresh(id);
  return { ok: true, message: "Note added." };
}

export async function setLeadStage(id: number, stage: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Your session has ended. Sign in again." };
  if (!can(session.role, "enquiries", "status") && !can(session.role, "crm", "edit")) return { ok: false, error: "Your role can't do this." };
  if (!validId(id) || !isLeadStage(stage)) return { ok: false, error: "That change isn't valid." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [before] = await db.select({ stage: leads.stage }).from(leads).where(eq(leads.id, id));
  if (!before) return { ok: false, error: "That lead no longer exists." };
  if (before.stage === stage) return { ok: true, message: "Nothing changed." };
  await db.update(leads).set({ stage, updatedAt: new Date() }).where(eq(leads.id, id));
  await logAudit(db, session.userId, "lead", id, `Stage ${before.stage} to ${stage}`);
  refresh(id);
  return { ok: true, message: `Status set to ${stage}.` };
}

const WHATSAPP_NOTE = "Opened a WhatsApp reply (wa.me). Whether it was sent isn't known.";

/** Adds a note when staff open a WhatsApp reply. Pressing it again within 2 minutes adds nothing. */
export async function logWhatsAppReply(id: number): Promise<ActionResult> {
  const auth = await authorize("crm", "edit");
  if (!auth.ok) return auth;
  if (!validId(id)) return { ok: false, error: "That lead isn't valid." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [lead] = await db.select({ id: leads.id }).from(leads).where(eq(leads.id, id));
  if (!lead) return { ok: false, error: "That lead no longer exists." };
  const [recent] = await db
    .select({ id: leadNotes.id })
    .from(leadNotes)
    .where(and(eq(leadNotes.leadId, id), eq(leadNotes.authorId, auth.session.userId), eq(leadNotes.text, WHATSAPP_NOTE), gt(leadNotes.createdAt, new Date(Date.now() - 2 * 60_000))))
    .orderBy(desc(leadNotes.createdAt))
    .limit(1);
  if (recent) return { ok: true, message: "Already noted." };
  await db.insert(leadNotes).values({ leadId: id, authorId: auth.session.userId, text: WHATSAPP_NOTE });
  await db.update(leads).set({ updatedAt: new Date() }).where(eq(leads.id, id));
  refresh(id);
  return { ok: true, message: "Noted." };
}

/** A lead typed in by staff (phone call, walk-in ...). It is given to the person who adds it. */
export async function addLeadByStaff(input: { name: string; mobile: string; email: string; source: string; projectSlug: string; note: string }): Promise<ActionResult & { id?: number }> {
  const auth = await authorize("crm", "edit");
  if (!auth.ok) return auth;
  const name = String(input?.name ?? "").trim().slice(0, 120);
  const mobile = cleanMobile(String(input?.mobile ?? ""));
  const email = String(input?.email ?? "").trim().toLowerCase().slice(0, 254);
  const source = isLeadSource(input?.source) ? input.source : "staff";
  if (!name) return { ok: false, error: "Enter the person's name." };
  if (!isValidMobile(mobile)) return { ok: false, error: "Enter a 10-digit Indian mobile number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email address, or leave it empty." };
  const project = (await getProjects()).find((p) => p.slug === input?.projectSlug) ?? null;
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [row] = await db
    .insert(leads)
    .values({ source, name, mobile, email: email || null, projectSlug: project?.slug ?? null, details: {}, assignedTo: auth.session.userId })
    .returning({ id: leads.id });
  if (!row) return { ok: false, error: "The lead couldn't be saved. Try again." };
  await logAudit(db, auth.session.userId, "lead", row.id, "Lead added by staff");
  const note = String(input?.note ?? "").trim().slice(0, 2000);
  if (note) await db.insert(leadNotes).values({ leadId: row.id, authorId: auth.session.userId, text: note });
  refresh(row.id);
  return { ok: true, message: "Lead added.", id: row.id };
}
