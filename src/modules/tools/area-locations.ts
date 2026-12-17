/**
 * MAP LOCATIONS FOR AREA RATES (server only). When staff save Admin > Area
 * rates, an area whose latitude and longitude are left at 0 gets them from
 * its pincode, so adding an area only needs the pincode and the rates.
 */
import "server-only";
import { isObject, type Json } from "@/lib/content/shape";
import { geocodePincode } from "./geocode";

export async function fillAreaLocations(value: Json): Promise<{ value: Json } | { error: string }> {
  if (!Array.isArray(value)) return { value };
  const out: Json[] = [];
  for (const [i, area] of value.entries()) {
    if (!isObject(area)) {
      out.push(area);
      continue;
    }
    const lat = typeof area.lat === "number" ? area.lat : 0;
    const lng = typeof area.lng === "number" ? area.lng : 0;
    if (lat && lng) {
      out.push(area);
      continue;
    }
    const pincode = String(area.pincode ?? "").trim();
    const place = await geocodePincode(pincode);
    if (!place) return { error: `Item ${i + 1} (${pincode || "no pincode"}): we couldn't find this pincode on the map. Check it, or type the latitude and longitude.` };
    out.push({
      ...area,
      lat: place.lat,
      lng: place.lng,
      area: String(area.area ?? "").trim() || place.place,
      district: String(area.district ?? "").trim() || place.district,
      state: String(area.state ?? "").trim() || place.state,
    });
  }
  return { value: out };
}
