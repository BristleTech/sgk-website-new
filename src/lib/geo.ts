/**
 * MAP HELPERS for the pincode lookup: India's bounds, pincode format and
 * "nearest area with figures" from a point on the map.
 */
import { kmBetween } from "./calc";

export type Point = { lat: number; lng: number };

/** A 6-digit Indian pincode (never starts with 0). */
export const isPincode = (v: string): boolean => /^[1-9]\d{5}$/.test(v);

/** Roughly mainland India and its islands. */
export const inIndia = (p: Point): boolean => p.lat >= 6 && p.lat <= 37.5 && p.lng >= 68 && p.lng <= 97.5;

/** How far from a searched place we still show an area's figures. */
export const NEAREST_MAX_KM = 40;

/** The closest item to a point, with its distance, or null when none is within maxKm. */
export function nearest<T extends Point>(items: readonly T[], at: Point, maxKm = NEAREST_MAX_KM): { item: T; km: number } | null {
  let best: { item: T; km: number } | null = null;
  for (const item of items) {
    if (!inIndia(item)) continue;
    const km = kmBetween(at, item);
    if (km <= maxKm && (!best || km < best.km)) best = { item, km };
  }
  return best;
}

/** "under 1 km", "7 km". */
export const kmText = (km: number): string => (km < 1 ? "under 1 km" : `${Math.round(km)} km`);
