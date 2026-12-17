import { describe, expect, it } from "vitest";
import { areaRates } from "@/data/tools";
import { CONTENT_CHECKS } from "@/lib/content/checks";
import { inIndia, isPincode, kmText, nearest } from "./geo";

describe("pincodes and places", () => {
  it("checks pincodes", () => {
    expect(isPincode("562114")).toBe(true);
    expect(isPincode("062114")).toBe(false);
    expect(isPincode("56211")).toBe(false);
  });
  it("knows India's bounds", () => {
    expect(inIndia({ lat: 13.07, lng: 77.8 })).toBe(true);
    expect(inIndia({ lat: 0, lng: 0 })).toBe(false);
    expect(inIndia({ lat: 51.5, lng: -0.1 })).toBe(false);
  });
  it("writes distances", () => {
    expect(kmText(0.4)).toBe("under 1 km");
    expect(kmText(6.6)).toBe("7 km");
  });
});

describe("nearest area", () => {
  it("finds the closest area with figures", () => {
    // Marathahalli, Bengaluru (560037): KR Puram is the closest sample area.
    const r = nearest(areaRates, { lat: 12.9597, lng: 77.6991 });
    expect(r?.item.area).toBe("KR Puram");
    expect(r!.km).toBeLessThan(10);
  });
  it("finds nothing when every area is too far", () => {
    expect(nearest(areaRates, { lat: 28.61, lng: 77.21 })).toBeNull(); // Delhi
  });
  it("skips areas without a map location", () => {
    expect(nearest([{ lat: 0, lng: 0 }], { lat: 0.1, lng: 0.1 })).toBeNull();
  });
});

describe("area rate checks", () => {
  const check = CONTENT_CHECKS.areaRates!;
  const a = areaRates[0]!;
  const v = (over: object) => [{ ...a, ...over }] as never;
  it("accepts the samples", () => expect(check(areaRates as never)).toBeNull());
  it("rejects bad pincodes and repeats", () => {
    expect(check(v({ pincode: "123" }))).toMatch(/6 digits/);
    expect(check([a, a] as never)).toMatch(/listed twice/);
  });
  it("rejects a market range upside down", () => expect(check(v({ marketLow: 5000, marketHigh: 3000 }))).toMatch(/market low/));
  it("rejects a location outside India but allows 0 to be filled in", () => {
    expect(check(v({ lat: 51.5, lng: -0.1 }))).toMatch(/outside India/);
    expect(check(v({ lat: 0, lng: 0 }))).toBeNull();
  });
  it("rejects trend years out of order", () => expect(check(v({ trend: [[2026, 3000], [2025, 2800]] }))).toMatch(/oldest first/));
});
