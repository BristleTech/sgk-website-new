/**
 * CALCULATOR MATHS: EMI, the full cost of a plot, down-payment choices,
 * distance between two places, and date helpers for the site-visit calendar.
 *
 * Pure functions (no React), ported from the design, so they can be
 * checked by hand: e.g. emi(2300000, 8.75, 15) ≈ ₹ 22,987 a month.
 */
import type { CalcSettings, StateCharges, VisitSlots } from "@/types/content";

/** Monthly payment on a loan of P at ratePct a year over years. */
export function emi(P: number, ratePct: number, years: number): number {
  const r = ratePct / 1200;
  const n = years * 12;
  if (P <= 0 || n <= 0) return 0;
  return r === 0 ? P / n : (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
}

/** Down payment amounts a visitor can pick (sorted, no duplicates). */
export function downOptions(loan: CalcSettings["loan"]): number[] {
  const o = [...new Set(loan.downOptions.map(Number).filter((v) => v > 0))].sort((a, b) => a - b);
  return o.length ? o : [loan.downAmount || 200000];
}

/** The pre-picked down payment. */
export function defaultDown(loan: CalcSettings["loan"]): number {
  const o = downOptions(loan);
  return o.includes(loan.downAmount) ? loan.downAmount : (o[0] ?? 0);
}

/**
 * A down payment equal to or above the price makes no sense, so those
 * amounts are switched off. If the chosen one is off, the largest that fits is used.
 */
export function usableDown(options: number[], chosen: number, price: number): { value: number; disabled: Set<number> } {
  const disabled = new Set(price > 0 ? options.filter((v) => v >= price) : []);
  if (!disabled.has(chosen)) return { value: chosen, disabled };
  const ok = options.filter((v) => !disabled.has(v));
  return { value: ok[ok.length - 1] ?? 0, disabled };
}

/** "₹2 lakh", "₹10 lakh". */
export const downLabel = (v: number) => "₹" + (v / 1e5).toFixed(1).replace(/\.0$/, "") + " lakh";

export type CostPart = { label: string; value: number; colour: string };

export type LandInput = {
  sqft: number;
  rate: number;
  corner: boolean;
  park: boolean;
  east: boolean;
  charges: StateCharges;
  premiums: CalcSettings["premiums"];
};

/** Plot cost plus stamp duty, registration, development, legal fee and GST. */
export function landCost(i: LandInput): { premiumPct: number; parts: CostPart[]; total: number; plotCost: number } {
  const premiumPct = (i.corner ? i.premiums.cornerPct : 0) + (i.park ? i.premiums.parkPct : 0) + (i.east ? i.premiums.eastPct : 0);
  const plotCost = i.sqft * i.rate * (1 + premiumPct / 100);
  const development = i.sqft * i.charges.developmentPerSqft;
  const parts: CostPart[] = [
    { label: "Plot cost", value: plotCost, colour: "var(--accent)" },
    { label: "Stamp duty", value: (plotCost * i.charges.stampDutyPct) / 100, colour: "var(--gold)" },
    { label: "Registration", value: (plotCost * i.charges.registrationPct) / 100, colour: "var(--acct)" },
    { label: "Development", value: development, colour: "var(--st-booked)" },
    { label: "Legal", value: i.sqft ? i.charges.legalFee : 0, colour: "var(--admin)" },
    { label: "GST", value: (development * i.charges.gstPctOnDevelopment) / 100, colour: "var(--lock)" },
  ];
  return { premiumPct, parts, plotCost, total: parts.reduce((s, x) => s + x.value, 0) };
}

/** Straight-line distance in km between two lat/lng points. */
export function kmBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/* ---------- Dates (local time, as "YYYY-MM-DD" keys) ---------- */

const pad2 = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export function fromKey(k: string): Date {
  const [y = 0, m = 1, d = 1] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
}
/** "Mon, 14 Dec". */
export const formatDay = (k: string) => fromKey(k).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
/** "1 Nov 2026". */
export const formatDate = (k: string) => fromKey(k).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Visit times on a day: none for past days and closed dates. */
export function slotsFor(k: string, today: string, slots: VisitSlots): string[] {
  if (k < today || slots.blackout.includes(k)) return [];
  return slots.byWeekday[fromKey(k).getDay()] ?? [];
}
