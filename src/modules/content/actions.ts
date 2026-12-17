"use server";

/**
 * CONTENT ACTIONS (staff): save or reset one content key (Settings, Content,
 * Careers, Area rates, Calculators). The key's admin module decides who may
 * do it (edit level). Each save is checked against the sample's shape,
 * recorded in the audit log, and the website is refreshed at once.
 */
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { siteContent } from "@/db/schema";
import { CONTENT_CHECKS } from "@/lib/content/checks";
import { CONTENT_RULES } from "@/lib/content/editor-options";
import { CONTENT, isContentKey } from "@/lib/content/keys";
import { checkShape, isObject, type Json } from "@/lib/content/shape";
import { logAudit } from "@/modules/admin/audit";
import { NOT_SET_UP } from "@/modules/auth/config";
import { authorize } from "@/modules/auth/session";
import { fillAreaLocations } from "@/modules/tools/area-locations";
import { geocodePincode, type PincodePlace } from "@/modules/tools/geocode";
import { refreshWebsite } from "./refresh";
import { calculatorsLive } from "@/lib/tools";
import { listSitePictures, listUploads } from "@/lib/uploads";

const LOCKED = "Calculators are locked until the calculator tools open on the website.";

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

const MAX_BYTES = 1_000_000;

/** Slugs of a fixed list must stay exactly the sample's. */
function sameSlugs(value: Json, sample: Json): boolean {
  const slugs = (v: Json) => (Array.isArray(v) ? v.map((i) => (isObject(i) ? String(i.slug) : "")).sort().join(",") : "");
  return slugs(value) === slugs(sample);
}

export async function saveContent(key: string, value: Json): Promise<ActionResult> {
  if (!isContentKey(key)) return { ok: false, error: "Unknown content." };
  const entry = CONTENT[key];
  const auth = await authorize(entry.module, "edit");
  if (!auth.ok) return auth;
  if (entry.module === "calculators" && !calculatorsLive) return { ok: false, error: LOCKED };
  if (JSON.stringify(value ?? null).length > MAX_BYTES) return { ok: false, error: "This content is too large to save." };

  const rules = CONTENT_RULES[key] ?? {};
  const sample = entry.sample as unknown as Json;
  const problem = checkShape(value, sample, rules.choices);
  if (problem) return { ok: false, error: problem };
  if (rules.fixedLength && !sameSlugs(value, sample)) return { ok: false, error: "These pages can't be added, removed or renamed." };
  // Area rates: areas saved with latitude and longitude 0 get them from their pincode.
  if (key === "areaRates" && !CONTENT_CHECKS.areaRates!(value)) {
    const filled = await fillAreaLocations(value);
    if ("error" in filled) return { ok: false, error: filled.error };
    value = filled.value;
  }
  const extra = CONTENT_CHECKS[key]?.(value);
  if (extra) return { ok: false, error: extra };

  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const now = new Date();
  await db
    .insert(siteContent)
    .values({ key, data: value, updatedAt: now, updatedBy: auth.session.userId })
    .onConflictDoUpdate({ target: siteContent.key, set: { data: value, updatedAt: now, updatedBy: auth.session.userId } });
  await logAudit(db, auth.session.userId, "content", key, `Saved ${entry.label}`);
  refreshWebsite();
  return { ok: true, message: "Saved. The website shows the change now." };
}

/** Removes the saved version: the website goes back to the sample in src/data. */
export async function resetContent(key: string): Promise<ActionResult> {
  if (!isContentKey(key)) return { ok: false, error: "Unknown content." };
  const entry = CONTENT[key];
  const auth = await authorize(entry.module, "edit");
  if (!auth.ok) return auth;
  if (entry.module === "calculators" && !calculatorsLive) return { ok: false, error: LOCKED };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  await db.delete(siteContent).where(eq(siteContent.key, key));
  await logAudit(db, auth.session.userId, "content", key, `Restored the sample ${entry.label}`);
  refreshWebsite();
  return { ok: true, message: "Restored the sample content." };
}

/**
 * Admin > Area rates: find a pincode on the map (OpenStreetMap) while editing,
 * so area, district, state, latitude and longitude fill themselves in.
 */
export async function findPincode(raw: string): Promise<{ ok: true; place: PincodePlace } | { ok: false; error: string }> {
  const auth = await authorize("areaRates", "edit");
  if (!auth.ok) return auth;
  const pincode = String(raw ?? "").trim();
  if (!/^[1-9]\d{5}$/.test(pincode)) return { ok: false, error: "Enter a 6-digit pincode." };
  const place = await geocodePincode(pincode);
  return place ? { ok: true, place } : { ok: false, error: `Pincode ${pincode} wasn't found on the map. Check it, or type the details yourself.` };
}

/** Pictures for a content picture field's "Choose one already uploaded": uploads first, then the website's own. */
export async function listPictures(): Promise<{ ok: true; uploads: string[]; site: string[] } | { ok: false; error: string }> {
  const auth = await authorize("content", "edit");
  if (!auth.ok) return auth;
  const [uploads, site] = await Promise.all([listUploads(), listSitePictures()]);
  return { ok: true, uploads, site };
}
