/**
 * PINCODE TO MAP LOCATION (server only), using OpenStreetMap's free geocoder
 * (Nominatim). Its rules: at most one request a second, a clear app name,
 * and cache what you get. So results (and misses) are cached for a day,
 * requests are spaced out, and a slow answer is given up after 5 seconds.
 * Only the pincode is sent: never anything about the visitor.
 */
import "server-only";
import { inIndia, isPincode } from "@/lib/geo";
import { siteUrl } from "@/lib/site-url";

export type PincodePlace = { pincode: string; lat: number; lng: number; place: string; district: string; state: string };

const DAY = 24 * 60 * 60_000;
const store = globalThis as unknown as { __sgkGeo?: Map<string, { at: number; value: PincodePlace | null }>; __sgkGeoLast?: number };
const cache = (store.__sgkGeo ??= new Map());

type NominatimHit = { lat: string; lon: string; address?: Record<string, string> };

export async function geocodePincode(pincode: string): Promise<PincodePlace | null> {
  if (!isPincode(pincode)) return null;
  const hit = cache.get(pincode);
  if (hit && Date.now() - hit.at < DAY) return hit.value;

  // One request a second across the whole server.
  const wait = (store.__sgkGeoLast ?? 0) + 1100 - Date.now();
  store.__sgkGeoLast = Date.now() + Math.max(0, wait);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));

  let value: PincodePlace | null = null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?postalcode=${pincode}&countrycodes=in&format=jsonv2&addressdetails=1&limit=1`;
    const res = await fetch(url, {
      headers: { "User-Agent": `SGK-website-pincode-lookup/1.0 (+${siteUrl})`, Accept: "application/json", "Accept-Language": "en" },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const [first] = (await res.json()) as NominatimHit[];
    if (first) {
      const lat = Number(first.lat);
      const lng = Number(first.lon);
      const a = first.address ?? {};
      if (Number.isFinite(lat) && Number.isFinite(lng) && inIndia({ lat, lng })) {
        value = {
          pincode,
          lat: Math.round(lat * 1e4) / 1e4,
          lng: Math.round(lng * 1e4) / 1e4,
          place: a.suburb ?? a.town ?? a.city ?? a.village ?? a.county ?? "",
          district: a.state_district ?? a.county ?? "",
          state: a.state ?? "",
        };
      }
    }
  } catch (err) {
    // Not cached, so the next search tries again.
    console.error("geocodePincode:", err instanceof Error ? err.message : err);
    return null;
  }
  cache.set(pincode, { at: Date.now(), value });
  if (cache.size > 5000) cache.delete(cache.keys().next().value!);
  return value;
}
