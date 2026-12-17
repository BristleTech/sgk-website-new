/**
 * SIMPLE RATE LIMIT (server only), kept in memory: enough for one server
 * process on the VPS. Stops a script from filling the CRM through the forms.
 */
import "server-only";

const hits = new Map<string, number[]>();

/** True when `key` has been used fewer than `max` times in the last `windowMs`; records this use. */
export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  // Keep the map small.
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}
