import { describe, expect, it } from "vitest";
import { detailLabel, ENQUIRY_SOURCES, isLeadSource, isLeadStage, LEAD_STAGES, leadRef, OPEN_STAGES, sourceLabel } from "./constants";

describe("lead helpers", () => {
  it("formats lead references", () => {
    expect(leadRef(1)).toBe("L-1001");
    expect(leadRef(42)).toBe("L-1042");
  });

  it("knows the design's stages, and open stages exclude Lost", () => {
    expect(LEAD_STAGES).toEqual(["New", "Contacted", "Visit scheduled", "Visited", "Negotiation", "Hold", "Lost"]);
    expect(OPEN_STAGES).not.toContain("Lost");
    expect(isLeadStage("Hold")).toBe(true);
    expect(isLeadStage("hold")).toBe(false);
  });

  it("accepts only known sources", () => {
    expect(isLeadSource("partner")).toBe(true);
    expect(isLeadSource("toString")).toBe(false);
    expect(isLeadSource("admin")).toBe(false);
    for (const s of ENQUIRY_SOURCES) expect(isLeadSource(s)).toBe(true);
    expect(sourceLabel("jd-jv")).toBe("JD / JV land");
  });

  it("labels form answers", () => {
    expect(detailLabel("rera")).toBe("RERA number");
    expect(detailLabel("mapLink")).toBe("Map Link");
    expect(detailLabel("unit")).toBe("Unit");
  });
});
