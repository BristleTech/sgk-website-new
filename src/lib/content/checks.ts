/**
 * EXTRA CHECKS for some content keys, on top of the shape check: email
 * addresses, the WhatsApp number, the redirect delay and the home page's
 * pictures. Run on the server by
 * saveContent before anything is stored.
 */
import { isWhatsAppNumber } from "@/lib/follow-up";
import { inIndia, isPincode } from "@/lib/geo";
import { socialLinkProblem } from "@/lib/social";
import { isObject, type Json } from "./shape";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v: Json | undefined) => (typeof v === "string" ? v.trim() : "");

function emails(obj: Json, fields: string[], optional: string[] = []): string | null {
  if (!isObject(obj)) return null;
  for (const f of [...fields, ...optional]) {
    const v = str(obj[f]);
    if (!v && optional.includes(f)) continue;
    if (obj[f] !== undefined && !EMAIL.test(v)) return `${f === "partnerEmail" ? "Partner enquiries email" : f} must be a valid email address${optional.includes(f) ? ", or empty" : ""}.`;
  }
  return null;
}

const num = (v: Json | undefined) => (typeof v === "number" ? v : NaN);

function areaRates(v: Json): string | null {
  if (!Array.isArray(v)) return null;
  const seen = new Set<string>();
  for (const [i, a] of v.entries()) {
    if (!isObject(a)) continue;
    const at = `Item ${i + 1}${str(a.area) ? ` (${str(a.area)})` : ""}`;
    const pin = str(a.pincode);
    if (!isPincode(pin)) return `${at}: the pincode must be 6 digits.`;
    if (seen.has(pin)) return `${at}: pincode ${pin} is listed twice.`;
    seen.add(pin);
    if (!str(a.area)) return `${at}: enter the area name.`;
    const [g, lo, hi] = [num(a.guidance), num(a.marketLow), num(a.marketHigh)];
    if (!(g > 0) || !(lo > 0) || !(hi > 0)) return `${at}: guidance value and market range must be above 0.`;
    if (lo > hi) return `${at}: market low can't be more than market high.`;
    const lat = num(a.lat);
    const lng = num(a.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng) && !inIndia({ lat, lng })) return `${at}: the map location is outside India. Set latitude and longitude to 0 to find it from the pincode.`;
    if (Array.isArray(a.trend)) {
      const years = a.trend.map((t) => (Array.isArray(t) ? num(t[0]) : NaN));
      if (years.some((y, j) => !Number.isInteger(y) || (j > 0 && y <= years[j - 1]!))) return `${at}: trend years must be whole years, oldest first.`;
      if (a.trend.some((t) => Array.isArray(t) && !(num(t[1]) > 0))) return `${at}: every trend rate must be above 0.`;
    }
  }
  return null;
}

/** A picture on this website: one that ships with it (/img/...) or one uploaded in the admin (/media/...). */
export const isSitePicture = (src: string): boolean => /^\/(img|media)\/[\w.-]+\.(jpe?g|png|webp)$/i.test(src);

/** The home page sliders may only show pictures on this website (a typo or outside link would break the page). */
function home(v: Json): string | null {
  if (!isObject(v)) return null;
  const lists: [string, string][] = [
    ["heroSlides", "Hero slide"],
    ["featuredSlides", "Featured slide"],
  ];
  for (const [key, name] of lists) {
    const list = v[key];
    if (!Array.isArray(list)) continue;
    for (const [i, s] of list.entries()) {
      if (!isObject(s)) continue;
      const media = key === "heroSlides" && isObject(s.media) ? s.media : s;
      const pics = media.kind === "image" ? [str(media.src)] : media.kind === "video" ? [str(media.poster)] : [];
      if (pics.some((p) => !isSitePicture(p))) return `${name} ${i + 1}: upload a picture or choose one (JPG, PNG or WebP).`;
    }
  }
  return null;
}

export const CONTENT_CHECKS: Record<string, (value: Json) => string | null> = {
  areaRates,
  home,
  site: (v) => {
    if (isObject(v) && Array.isArray(v.social)) {
      const seen = new Set<string>();
      for (const s of v.social) {
        if (!isObject(s)) continue;
        const name = str(s.name);
        if (seen.has(name)) return `Social media: ${name} is listed twice.`;
        seen.add(name);
        // A link that is switched off may be left empty; one that is filled in must still be right.
        if (s.enabled !== true && !str(s.url)) continue;
        const problem = socialLinkProblem(name, str(s.url));
        if (problem) return `Social media: ${problem}`;
      }
    }
    if (isObject(v) && v.whatsapp !== undefined && !isWhatsAppNumber(str(v.whatsapp)))
      return "WhatsApp must be the number in digits only, with the country code (e.g. 918122544644).";
    return emails(v, ["email", "hrEmail", "investEmail"]);
  },
  leadFollowUp: (v) => {
    if (!isObject(v)) return null;
    const after = v.afterEnquiry;
    if (isObject(after) && after.delaySecs !== undefined) {
      const d = after.delaySecs;
      if (typeof d !== "number" || !Number.isInteger(d) || d < 0 || d > 15) return "Delay must be a whole number of seconds from 0 to 15.";
    }
    return emails(v, [], ["partnerEmail"]);
  },
};
