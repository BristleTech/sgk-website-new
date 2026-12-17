/**
 * PROJECTS LIST FILTERS: reads the filter choices from the page address
 * (?status=ongoing&city=tirupati&smin=1200 ...) and picks the matching
 * projects. Kept in the address so a filtered list can be shared or bookmarked.
 *
 * Pure functions: used by the server page. The client filter bar only writes the address.
 */
import type { Plot, ProjectSummary } from "@/types/content";

export type Bounds = { sizeMin: number; sizeMax: number };

export type ProjectFilterValues = {
  status: string;
  city: string;
  approval: string;
  smin: number;
  smax: number;
};

/** Slider ends: smallest to largest plot. */
export function filterBounds(plots: Plot[]): Bounds {
  if (!plots.length) return { sizeMin: 0, sizeMax: 0 };
  const sizes = plots.map((p) => p.sqft);
  return {
    sizeMin: Math.min(...sizes),
    sizeMax: Math.max(...sizes),
  };
}

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function readFilters(params: Params, b: Bounds): ProjectFilterValues {
  const n = (key: string, fallback: number) => {
    const v = Number(one(params[key]));
    return Number.isFinite(v) && v > 0 ? v : fallback;
  };
  const smin = clamp(n("smin", b.sizeMin), b.sizeMin, b.sizeMax);
  return {
    status: one(params.status),
    city: one(params.city).toLowerCase(),
    approval: one(params.approval),
    smin,
    smax: clamp(n("smax", b.sizeMax), smin, b.sizeMax),
  };
}

/** True when the size slider is narrower than the full range. */
export const rangesActive = (f: ProjectFilterValues, b: Bounds) =>
  f.smin > b.sizeMin || f.smax < b.sizeMax;

export const filtersActive = (f: ProjectFilterValues, b: Bounds) => Boolean(f.status || f.city || f.approval) || rangesActive(f, b);

/** A project matches when at least one of its plots fits the size range. */
export function filterProjects(projects: ProjectSummary[], plots: Plot[], f: ProjectFilterValues, b: Bounds): ProjectSummary[] {
  return projects.filter((p) => {
    if (f.status && p.status !== f.status) return false;
    if (f.city && p.city.toLowerCase() !== f.city) return false;
    if (f.approval && p.approval !== f.approval) return false;
    const own = plots.filter((x) => x.projectId === p.id);
    if (!own.length) return !rangesActive(f, b); // no plots yet: only shown while the slider is open
    return own.some((x) => x.sqft >= f.smin && x.sqft <= f.smax);
  });
}
