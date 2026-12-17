/**
 * CONTENT SHAPE RULES, shared by the admin editor (browser) and the save
 * actions (server).
 *
 * Every piece of content has a template: its sample in src/data. An edit is
 * accepted only if it keeps the template's shape: the same fields, each with
 * the same kind of value (text, number, yes/no, list, group). This lets one
 * editor handle every kind of content without a page ever receiving data it
 * can't show.
 *
 * Special cases:
 *   - Lists whose items have a "type" or "kind" (story blocks, gallery, hero
 *     slides ...) are mixed lists: each item follows the sample item with the
 *     same type.
 *   - Groups named in DYNAMIC_FIELDS (stamp duty "states", visit times
 *     "byWeekday") have free names: entries can be added and renamed.
 *   - `choices` limits text fields to a list (e.g. FAQ category).
 */

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
export type JsonObject = { [k: string]: Json };
export type Choices = Record<string, readonly string[]>;

/** Groups whose entry names are free (all entries share one shape). */
export const DYNAMIC_FIELDS = new Set(["states", "byWeekday"]);

/**
 * The allowed values for the text field at `path`, if limited. Looks up
 * "parent.field" first (e.g. "stats.icon"), then "field" (e.g. "category").
 */
export function choicesFor(choices: Choices, path: string): readonly string[] | undefined {
  const parts = path.split(".").map((x) => x.replace(/\[\d+\]/g, ""));
  const field = parts.at(-1) ?? "";
  const parent = parts.at(-2) ?? "";
  return (parent && choices[`${parent}.${field}`]) || choices[field];
}

export const isObject = (v: unknown): v is JsonObject => typeof v === "object" && v !== null && !Array.isArray(v);

/** The field that tells the items of a mixed list apart ("type" or "kind"), if any. */
export function variantField(items: Json[]): "type" | "kind" | null {
  for (const f of ["type", "kind"] as const) if (items.length && items.every((i) => isObject(i) && typeof i[f] === "string")) return f;
  return null;
}

/** Sample item(s) for a list: one per variant for mixed lists, merging the fields of all samples of that variant. */
export function itemTemplates(items: Json[]): { field: "type" | "kind" | null; byVariant: Map<string, Json> } {
  const field = variantField(items);
  const byVariant = new Map<string, Json>();
  for (const item of items) {
    const key = field && isObject(item) ? String(item[field]) : "";
    const prev = byVariant.get(key);
    if (prev === undefined) byVariant.set(key, item);
    else if (isObject(prev) && isObject(item)) byVariant.set(key, { ...item, ...prev });
  }
  return { field, byVariant };
}

/** The template for one item of a list (matching its variant), or undefined. */
export function templateForItem(templateItems: Json[], item: Json): Json | undefined {
  const { field, byVariant } = itemTemplates(templateItems);
  if (field && isObject(item)) return byVariant.get(String(item[field]));
  return byVariant.get("") ?? templateItems[0];
}

/** An empty value of the same shape: "" for text, 0 for numbers, false, [] and groups of empty fields. Lists set the item's type themselves. */
export function blankFrom(t: Json): Json {
  if (typeof t === "string") return "";
  if (typeof t === "number") return 0;
  if (typeof t === "boolean") return false;
  if (Array.isArray(t)) return isTuple(t) ? t.map(blankFrom) : [];
  if (isObject(t)) return Object.fromEntries(Object.entries(t).map(([k, v]) => [k, blankFrom(v)]));
  return null;
}

/** A short fixed-length list of plain values, e.g. ["Hoskote", 4] or [2025, 1850]: edited as one row. */
export function isTuple(a: Json[]): boolean {
  return a.length >= 2 && a.length <= 3 && a.every((x) => typeof x !== "object" || x === null) && new Set(a.map((x) => typeof x)).size > 1;
}

/** "approvalNo" -> "Approval no", "ratePct" -> "Rate %". */
const LABELS: Record<string, string> = { "jd-jv": "JD / JV land", faq: "FAQ question", whatsapp: "WhatsApp", hrEmail: "HR email" };

export function labelFor(key: string): string {
  if (LABELS[key]) return LABELS[key];
  const words = key
    .replace(/Pct$/, " %")
    .replace(/Secs$/, " (seconds)")
    .replace(/PerSqft$/, " per sq ft")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const kind = (v: unknown) => (v === null ? "null" : Array.isArray(v) ? "list" : typeof v);
const KIND_TEXT: Record<string, string> = { string: "text", number: "a number", boolean: "yes or no", list: "a list", object: "a group of fields", null: "empty" };

/** Checks that `value` keeps the shape of `template`. Returns the first problem, or null when it's fine. */
export function checkShape(value: unknown, template: Json, choices: Choices = {}, path = ""): string | null {
  const where = path || "This content";
  if (kind(value) !== kind(template)) return `${where} must be ${KIND_TEXT[kind(template)] ?? "valid"}.`;

  if (typeof value === "string") {
    if (value.length > 20000) return `${where} is too long.`;
    if (/^\s*(javascript|data|vbscript):/i.test(value)) return `${where} can't start with "${value.split(":")[0]}:".`;
    const field = path.split(".").pop()?.replace(/\[\d+\]$/, "") ?? "";
    const allowed = choicesFor(choices, path);
    if (allowed && !allowed.includes(value)) return `${where} must be one of: ${allowed.join(", ")}.`;
    if (field === "slug" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) return `${where} may only use small letters, numbers and dashes.`;
    return null;
  }
  if (typeof value === "number") return Number.isFinite(value) ? null : `${where} must be a number.`;
  if (typeof value === "boolean") return null;

  if (Array.isArray(value)) {
    const t = template as Json[];
    if (value.length > 2000) return `${where} has too many items.`;
    if (isTuple(t)) {
      if (value.length !== t.length) return `${where} must have ${t.length} parts.`;
      for (let i = 0; i < t.length; i++) {
        const err = checkShape(value[i], t[i]!, choices, `${path}[${i + 1}]`);
        if (err) return err;
      }
      return null;
    }
    if (!t.length) return null;
    const { field } = itemTemplates(t);
    for (let i = 0; i < value.length; i++) {
      const item = value[i] as Json;
      const it = templateForItem(t, item);
      const at = path ? `${path}[${i + 1}]` : `Item ${i + 1}`;
      if (it === undefined) return `${at} has an unknown ${field ?? "type"}.`;
      const err = checkShape(item, it, choices, at);
      if (err) return err;
    }
    return null;
  }

  const v = value as JsonObject;
  const t = template as JsonObject;
  const field = path.split(".").pop() ?? "";
  if (DYNAMIC_FIELDS.has(field)) {
    const first = Object.values(t)[0];
    if (first === undefined) return null;
    for (const [k, item] of Object.entries(v)) {
      if (!k.trim()) return `${where} has an entry without a name.`;
      const err = checkShape(item, first, choices, `${path}.${k}`);
      if (err) return err;
    }
    return null;
  }
  for (const [k, item] of Object.entries(v)) {
    if (!Object.hasOwn(t, k)) return `${where} has an unknown field "${k}".`;
    const err = checkShape(item, t[k]!, choices, path ? `${path}.${k}` : k);
    if (err) return err;
  }
  return null;
}
