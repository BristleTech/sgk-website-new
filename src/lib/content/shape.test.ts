import { describe, expect, it } from "vitest";
import { faqs } from "@/data/faqs";
import { siteSettings } from "@/data/site";
import { calcSettings } from "@/data/tools";
import { CONTENT, CONTENT_KEYS } from "./keys";
import { CONTENT_RULES } from "./editor-options";
import { blankFrom, checkShape, labelFor, type Json } from "./shape";

const j = (v: unknown) => v as Json;

describe("checkShape", () => {
  it("accepts every sample as it is", () => {
    for (const key of CONTENT_KEYS) {
      const sample = j(CONTENT[key].sample);
      expect(checkShape(sample, sample, CONTENT_RULES[key]?.choices), key).toBeNull();
    }
  });

  it("rejects a value of the wrong kind", () => {
    expect(checkShape({ ...siteSettings, phone: 123 }, j(siteSettings))).toMatch(/phone must be text/);
    expect(checkShape("text", j(faqs))).toMatch(/must be a list/);
  });

  it("rejects unknown fields, including inherited names", () => {
    expect(checkShape({ ...siteSettings, extra: "x" }, j(siteSettings))).toMatch(/unknown field "extra"/);
    expect(checkShape(JSON.parse('{"constructor":"x"}'), j(siteSettings))).toMatch(/unknown field/);
  });

  it("blocks script links", () => {
    expect(checkShape({ ...siteSettings, email: "javascript:alert(1)" }, j(siteSettings))).toMatch(/can't start with/);
  });

  it("enforces fixed choices", () => {
    const bad = [{ ...faqs[0]!, category: "Other" }];
    expect(checkShape(bad, j(faqs), CONTENT_RULES.faqs!.choices)).toMatch(/must be one of/);
  });

  it("allows new entries in groups with free names", () => {
    const states = calcSettings.states as Record<string, unknown>;
    const first = Object.values(states)[0];
    const value = { ...calcSettings, states: { ...states, "New State": first } };
    expect(checkShape(j(value), j(calcSettings))).toBeNull();
  });

  it("allows missing fields and empty lists", () => {
    expect(checkShape({}, j(siteSettings))).toBeNull();
    expect(checkShape([], j(faqs))).toBeNull();
  });
});

describe("helpers", () => {
  it("makes blank values of the same shape", () => {
    expect(blankFrom({ a: "x", b: 2, c: true, d: [1] })).toEqual({ a: "", b: 0, c: false, d: [] });
  });
  it("turns field names into labels", () => {
    expect(labelFor("ratePerSqft")).toBe("Rate per sq ft");
    expect(labelFor("stampPct")).toBe("Stamp %");
  });
});
