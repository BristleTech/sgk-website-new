"use server";

/**
 * PINCODE LOOKUP ACTION (public): where a pincode is on the map, so the tool
 * can show the nearest area with figures. Limited to 20 lookups per 10
 * minutes from one connection.
 */
import { headers } from "next/headers";
import { isPincode } from "@/lib/geo";
import { allow } from "@/lib/rate-limit";
import { geocodePincode, type PincodePlace } from "./geocode";

export type LocateResult = { ok: true; place: PincodePlace } | { ok: false; error: string };

export async function locatePincode(raw: string): Promise<LocateResult> {
  const pincode = String(raw ?? "").trim();
  if (!isPincode(pincode)) return { ok: false, error: "Enter a 6-digit pincode." };
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "local";
  if (!allow(`pin:${ip}`, 20, 10 * 60_000)) return { ok: false, error: "Too many lookups. Please wait a few minutes." };
  const place = await geocodePincode(pincode);
  return place ? { ok: true, place } : { ok: false, error: `We couldn't find pincode ${pincode} on the map.` };
}
