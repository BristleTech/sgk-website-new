/**
 * SOCIAL MEDIA APPS the footer can link to (Admin > Settings > Contact and
 * menus > Social media). Safe for the browser: no imports.
 * `hosts` are the web addresses a link to that app may use; the admin and the
 * server both check a link against them, so a page can't link "Instagram" to
 * some other site by mistake.
 */
import type { SocialName } from "@/types/content";

export type SocialApp = { name: SocialName; example: string; hosts: readonly string[] };

export const SOCIAL_APPS: readonly SocialApp[] = [
  { name: "Instagram", example: "https://www.instagram.com/yourpage", hosts: ["instagram.com"] },
  { name: "Facebook", example: "https://www.facebook.com/yourpage", hosts: ["facebook.com", "fb.com", "fb.me"] },
  { name: "YouTube", example: "https://www.youtube.com/@yourchannel", hosts: ["youtube.com", "youtu.be"] },
  { name: "LinkedIn", example: "https://www.linkedin.com/company/yourcompany", hosts: ["linkedin.com"] },
  { name: "WhatsApp", example: "https://wa.me/918122544644", hosts: ["wa.me", "whatsapp.com"] },
  { name: "X", example: "https://x.com/yourpage", hosts: ["x.com", "twitter.com"] },
  { name: "Threads", example: "https://www.threads.net/@yourpage", hosts: ["threads.net", "threads.com"] },
  { name: "Telegram", example: "https://t.me/yourchannel", hosts: ["t.me", "telegram.me"] },
  { name: "Pinterest", example: "https://www.pinterest.com/yourpage", hosts: ["pinterest.com", "pinterest.co.in", "pin.it"] },
];

export const SOCIAL_NAMES: SocialName[] = SOCIAL_APPS.map((a) => a.name);
export const socialApp = (name: string): SocialApp | undefined => SOCIAL_APPS.find((a) => a.name === name);

/** Why a link can't be used for this app, or null when it's fine. */
export function socialLinkProblem(name: string, url: string): string | null {
  const app = socialApp(name);
  if (!app) return `${name} isn't a supported app.`;
  const link = url.trim();
  if (!link) return `Paste the ${name} link.`;
  let u: URL;
  try {
    u = new URL(link);
  } catch {
    return `The ${name} link must be a full web address, starting with https://`;
  }
  if (u.protocol !== "https:") return `The ${name} link must start with https://`;
  const host = u.hostname.toLowerCase();
  if (!app.hosts.some((h) => host === h || host.endsWith(`.${h}`))) return `That isn't ${/^[AEIOU]/.test(name) ? "an" : "a"} ${name} link (it should be on ${app.hosts[0]}).`;
  if (u.pathname.replace(/\/+$/, "") === "" && !u.search) return `Paste the link to your own ${name} page, not just ${host}.`;
  return null;
}
