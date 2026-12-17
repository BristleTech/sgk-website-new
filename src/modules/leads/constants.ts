/**
 * LEADS: stages, sources and labels shared by the website forms and the admin
 * (safe for the browser: no imports).
 */

/** The CRM stages from the design (STAGES), in order. */
export const LEAD_STAGES = ["New", "Contacted", "Visit scheduled", "Visited", "Negotiation", "Hold", "Lost"] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];
export const isLeadStage = (v: unknown): v is LeadStage => LEAD_STAGES.includes(v as LeadStage);

/** What each stage means, and what the salesperson does next. Shown on the board and the lead page. */
export const STAGE_GUIDE: Record<LeadStage, { means: string; next: string }> = {
  New: { means: "Just came in", next: "Call them, within a day" },
  Contacted: { means: "You've spoken to them", next: "Book a site visit" },
  "Visit scheduled": { means: "Site visit booked", next: "Confirm the day before" },
  Visited: { means: "They came to the site", next: "Follow up on plot and price" },
  Negotiation: { means: "Discussing the price", next: "Agree the price" },
  Hold: { means: "A plot is kept for them", next: "Collect the token amount" },
  Lost: { means: "Not going ahead", next: "Nothing. Note the reason" },
};

/** Stages that still need work (used for "open" counts and follow-ups). */
export const OPEN_STAGES: LeadStage[] = ["New", "Contacted", "Visit scheduled", "Visited", "Negotiation", "Hold"];

/** Which website form a lead came from. */
export const LEAD_SOURCES = {
  callback: "Callback request",
  visit: "Site visit",
  partner: "Partner enquiry",
  "jd-jv": "JD / JV land",
  investment: "Investment",
  contact: "Contact form",
  faq: "FAQ question",
  /** Typed in by staff from the CRM's "New lead" (a phone call, walk-in ...). Not a website form. */
  staff: "Added by staff",
} as const;
export type LeadSource = keyof typeof LEAD_SOURCES;
export const isLeadSource = (v: unknown): v is LeadSource => typeof v === "string" && Object.hasOwn(LEAD_SOURCES, v);
export const sourceLabel = (s: string): string => (isLeadSource(s) ? LEAD_SOURCES[s] : s);

/** Sources shown on the admin's Enquiries page (partner and Opportunities forms). */
export const ENQUIRY_SOURCES: LeadSource[] = ["partner", "jd-jv", "investment"];

/** "L-1001" style reference shown to staff. */
export const leadRef = (id: number): string => `L-${1000 + id}`;

/** Friendly names for the extra answers kept in a lead's details. */
export const DETAIL_LABELS: Record<string, string> = {
  programme: "Programme",
  location: "Location",
  rera: "RERA number",
  time: "Preferred time",
  date: "Visit date",
  slot: "Visit time",
  people: "People",
  pickup: "Pickup",
  message: "Message",
  question: "Question",
};
export const detailLabel = (key: string): string =>
  DETAIL_LABELS[key] ?? key.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

/** The CRM board's quick filters ("" = all). Links can open the board with one on: /admin/crm?quick=due. */
export const CRM_QUICKS = ["", "mine", "unassigned", "waiting", "due", "today"] as const;
export type CrmQuick = (typeof CRM_QUICKS)[number];
export const isCrmQuick = (v: unknown): v is CrmQuick => CRM_QUICKS.includes(v as CrmQuick);
