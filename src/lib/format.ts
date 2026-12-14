/**
 * FORMAT HELPERS: small functions for money, phone links, WhatsApp links,
 * mobile number checks and YouTube links.
 */

/** "₹ 1,850" in Indian digit grouping. */
export const inr = (n: number): string => "₹ " + Math.round(n).toLocaleString("en-IN");

/** Plain number in Indian digit grouping. */
export const num = (n: number): string => Math.round(n).toLocaleString("en-IN");

/** wa.me link with a pre-filled message. */
export const whatsappLink = (digits: string, message: string): string =>
  `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

/** "tel:" link from a display phone number. */
export const telLink = (phone: string): string => "tel:" + phone.replace(/[^\d+]/g, "");

/** Keeps the digits and drops a leading 91 country code. */
export const cleanMobile = (value: string): string => value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");

/** A 10-digit Indian mobile number (starts with 6 to 9). */
export const isValidMobile = (digits: string): boolean => /^[6-9]\d{9}$/.test(digits);

/** The 11-character video ID from a YouTube watch, youtu.be, shorts or embed link. */
export function youTubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([\w-]{11})(?:[?&#/]|$)/);
  return m?.[1] ?? null;
}

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

/** "₹ 18.5 L" (lakh), or "₹ 1.25 Cr" (crore) from 1 crore up. */
export const lakhOrCrore = (n: number): string =>
  n >= 1e7 ? "₹ " + (n / 1e7).toFixed(2).replace(/\.?0+$/, "") + " Cr" : "₹ " + (n / 1e5).toFixed(1).replace(/\.0$/, "") + " L";

/** "1,200 sq ft". */
export const sqft = (n: number): string => num(n) + " sq ft";

/** Minutes to read a text at 200 words a minute (at least 1). */
export const readMinutes = (text: string): number => Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 200));

/** "2026-11-12" -> "12 Nov 2026". */
export const shortDate = (iso: string): string =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
