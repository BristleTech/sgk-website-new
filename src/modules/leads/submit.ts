"use server";

/**
 * SUBMIT A WEBSITE FORM (public server action).
 *
 * Every form (callback, site visit, partner, JD/JV, investment, contact, FAQ)
 * calls submitLead. It:
 *   1. checks the input again on the server (never trust the browser);
 *   2. stops spam: a hidden "website" field that people never fill in, and at
 *      most 5 submissions per 10 minutes from one connection;
 *   3. saves a lead with stage "New", given in turn to the sales person with
 *      the fewest open leads;
 *   4. emails the team (sales; the investment address for JD/JV and
 *      investment; the partner address for Channel Partner applications) with
 *      the details, a "Reply on WhatsApp" link and a link to the lead in the admin;
 *   5. for every form except partner applications, returns a wa.me link to the
 *      company WhatsApp with a filled-in message, which the form opens after a
 *      short delay (Admin > Settings > Enquiry follow-up).
 */

import { and, count, eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/db";
import { leads, users } from "@/db/schema";
import { getLeadFollowUp, getProjects, getSiteSettings } from "@/lib/content";
import { sendEmail } from "@/lib/email";
import { cleanMobile, isValidMobile, whatsappLink } from "@/lib/format";
import { fillTemplate, firstName, isWhatsAppNumber, leadWhatsAppLink, projectText } from "@/lib/follow-up";
import { allow } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/site-url";
import { logAudit } from "@/modules/admin/audit";
import { detailLabel, isLeadSource, leadRef, OPEN_STAGES, sourceLabel, type LeadSource } from "./constants";

export type LeadInput = {
  source: LeadSource;
  name: string;
  mobile: string;
  email?: string;
  projectSlug?: string;
  plotNo?: number | string;
  /** Extra answers, e.g. { location, rera } or { date, slot, people, pickup }. */
  details?: Record<string, string>;
  /** Honeypot: hidden from people, so only bots fill it in. */
  website?: string;
};

/** whatsapp: where to send the visitor next (company chat, message filled in), after delaySecs. */
export type LeadResult = { ok: true; ref: string; whatsapp?: { url: string; delaySecs: number } } | { ok: false; error: string };

const emailOk = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function cleanDetails(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw).slice(0, 20)) {
    if (!/^[a-zA-Z][\w-]{0,40}$/.test(k)) continue;
    const s = String(v ?? "").trim().slice(0, 2000);
    if (s) out[k] = s;
  }
  return out;
}

export async function submitLead(input: LeadInput): Promise<LeadResult> {
  const settings = await getSiteSettings();
  const offline = `Our forms are offline right now. Please call us on ${settings.phone}.`;

  // 1. Check the input.
  if (!isLeadSource(input?.source) || input.source === "staff") return { ok: false, error: "This form can't be sent." };
  const name = String(input.name ?? "").trim().slice(0, 120);
  const mobile = cleanMobile(String(input.mobile ?? ""));
  const email = String(input.email ?? "").trim().toLowerCase();
  if (!name) return { ok: false, error: "Enter your name." };
  if (!isValidMobile(mobile)) return { ok: false, error: "Enter a 10-digit Indian mobile number." };
  if (email && !emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  const details = cleanDetails(input.details);
  if (input.source === "partner" && (!email || !details.location)) return { ok: false, error: "Enter your email and location." };
  if (input.source === "visit" && (!details.date || !details.slot)) return { ok: false, error: "Pick a day and a time." };

  const projects = await getProjects();
  const project = projects.find((p) => p.slug === input.projectSlug) ?? null;
  const plotNo = Number(input.plotNo);
  const plot = project && Number.isInteger(plotNo) && plotNo > 0 && plotNo < 100_000 ? plotNo : null;

  // 2. Spam checks. A filled-in honeypot gets a normal "thank you", so bots learn nothing.
  if (input.website) return { ok: true, ref: "L-0" };
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "local";
  if (!allow(`lead:${ip}`, 5, 10 * 60_000) || !allow(`lead-m:${mobile}`, 3, 10 * 60_000))
    return { ok: false, error: "Too many requests. Please wait a few minutes, or call us." };

  const db = getDb();
  if (!db) return { ok: false, error: offline };

  // 3. Save, given to the sales person with the fewest open leads.
  let id: number;
  try {
    const sales = await db
      .select({ id: users.id, open: count(leads.id) })
      .from(users)
      .leftJoin(leads, and(eq(leads.assignedTo, users.id), inArray(leads.stage, OPEN_STAGES)))
      .where(eq(users.role, "sales"))
      .groupBy(users.id)
      .orderBy(count(leads.id), users.createdAt);
    const [row] = await db
      .insert(leads)
      .values({ source: input.source, name, mobile, email: email || null, projectSlug: project?.slug ?? null, plotNo: plot, details, assignedTo: sales[0]?.id ?? null })
      .returning({ id: leads.id });
    if (!row) return { ok: false, error: offline };
    id = row.id;
    await logAudit(db, null, "lead", id, `New lead from the website (${sourceLabel(input.source)})`);
  } catch (err) {
    console.error("submitLead:", err instanceof Error ? err.message : err);
    return { ok: false, error: offline };
  }

  // 4. Email the team. The lead is saved even if the email fails.
  const ref = leadRef(id);
  const followUp = await getLeadFollowUp();
  const about = projectText(project?.name, plot);
  const replyText = fillTemplate(followUp.replies?.[input.source] ?? "", { name: firstName(name), ref, enquiry: sourceLabel(input.source), project: about, staff: "the sales team" });
  const reply = leadWhatsAppLink(mobile, replyText) ?? "";
  const lines = [
    `New lead ${ref} from the website: ${sourceLabel(input.source)}`,
    "",
    `Name: ${name}`,
    `Phone: +91 ${mobile}`,
    email ? `Email: ${email}` : "",
    about ? `Project: ${about}` : "",
    ...Object.entries(details).map(([k, v]) => `${detailLabel(k)}: ${v}`),
    "",
    "Reply on WhatsApp (opens a chat with this person):",
    reply,
    "",
    "Open the lead in the admin:",
    `${siteUrl}/admin/crm/${id}`,
  ].filter((l, i, all) => l !== "" || all[i - 1] !== "");
  const to =
    input.source === "jd-jv" || input.source === "investment"
      ? settings.investEmail
      : input.source === "partner"
        ? followUp.partnerEmail?.trim() || settings.email
        : settings.email;
  await sendEmail({ to, subject: `${ref} · ${sourceLabel(input.source)}: ${name}`, text: lines.join("\n"), replyTo: email || undefined });

  // 5. Next stop for the visitor: the company WhatsApp. Partner applicants only see the thank-you message.
  const after = followUp.afterEnquiry;
  if (input.source !== "partner" && after?.enabled && isWhatsAppNumber(settings.whatsapp)) {
    const text = fillTemplate(after.message, { name, ref, enquiry: sourceLabel(input.source), project: about });
    return { ok: true, ref, whatsapp: { url: whatsappLink(settings.whatsapp, text), delaySecs: Math.min(15, Math.max(0, Math.round(after.delaySecs) || 0)) } };
  }
  return { ok: true, ref };
}
