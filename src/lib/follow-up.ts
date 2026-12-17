/**
 * ENQUIRY FOLLOW-UP MESSAGES: fills in the WhatsApp message templates from
 * Admin > Settings > Enquiry follow-up and builds wa.me links.
 *
 * wa.me links only open a chat with the text filled in: a person always
 * presses Send. Sending without a person (confirmations, alerts) needs the
 * paid WhatsApp Business API; see docs/WHATSAPP.md.
 */
import { whatsappLink } from "./format";

export type TemplateValues = Partial<Record<"name" | "ref" | "enquiry" | "project" | "staff", string | null | undefined>>;

const PLACEHOLDER = /\{(\w+)\}/g;

/**
 * Replaces {name}, {ref}, ... in a template. A line whose placeholders all come
 * out empty is left out ("Project: {project}" for a callback), and unknown
 * placeholders are removed.
 */
export function fillTemplate(template: string, values: TemplateValues): string {
  const get = (k: string) => String((values as Record<string, unknown>)[k] ?? "").trim();
  return template
    .split("\n")
    .filter((line) => {
      const keys = [...line.matchAll(PLACEHOLDER)].map((m) => m[1]!);
      return !keys.length || keys.some((k) => get(k));
    })
    .map((line) => line.replace(PLACEHOLDER, (_, k: string) => get(k)).replace(/ {2,}/g, " "))
    .join("\n")
    .trim();
}

/** Digits only, 10 to 15 long: a number wa.me accepts. */
export const isWhatsAppNumber = (digits: string): boolean => /^\d{10,15}$/.test(digits);

/** wa.me link to a lead's Indian mobile (10 digits) with a message, or null. */
export function leadWhatsAppLink(mobile10: string, message: string): string | null {
  return /^[6-9]\d{9}$/.test(mobile10) ? whatsappLink(`91${mobile10}`, message) : null;
}

/** "Timmiri Township, plot 12", or "" without a project. */
export const projectText = (projectName: string | null | undefined, plotNo: number | null | undefined): string =>
  projectName ? `${projectName}${plotNo ? `, plot ${plotNo}` : ""}` : "";

/** First name, for a friendly greeting. */
export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;
