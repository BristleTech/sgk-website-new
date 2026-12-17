import { describe, expect, it } from "vitest";
import { leadFollowUp } from "@/data/follow-up";
import { CONTENT_CHECKS } from "@/lib/content/checks";
import { siteSettings } from "@/data/site";
import { can, type Role } from "@/modules/auth/permissions";
import { replyLink } from "@/modules/leads/reply";
import { fillTemplate, isWhatsAppNumber, leadWhatsAppLink, projectText } from "./follow-up";

describe("fillTemplate", () => {
  it("fills placeholders", () => {
    expect(fillTemplate("Hi {name}, ref {ref}", { name: "Ravi", ref: "L-1001" })).toBe("Hi Ravi, ref L-1001");
  });
  it("leaves out a line whose placeholders are all empty", () => {
    expect(fillTemplate("Ref: {ref}\nProject: {project}\nThanks", { ref: "L-1" })).toBe("Ref: L-1\nThanks");
  });
  it("keeps a line when some placeholder has a value", () => {
    expect(fillTemplate("Hi {name}, about {project}.", { name: "Asha" })).toBe("Hi Asha, about .");
  });
  it("removes unknown placeholders", () => {
    expect(fillTemplate("Hi {name} {nope}!", { name: "Ravi" })).toBe("Hi Ravi !");
  });
});

describe("links", () => {
  it("builds a wa.me link only for a valid Indian mobile", () => {
    expect(leadWhatsAppLink("9876543210", "Hi there")).toBe("https://wa.me/919876543210?text=Hi%20there");
    expect(leadWhatsAppLink("12345", "Hi")).toBeNull();
  });
  it("checks company numbers", () => {
    expect(isWhatsAppNumber(siteSettings.whatsapp)).toBe(true);
    expect(isWhatsAppNumber("+91 81225 44644")).toBe(false);
  });
  it("describes the project", () => {
    expect(projectText("Timmiri Township", 12)).toBe("Timmiri Township, plot 12");
    expect(projectText(null, 12)).toBe("");
  });
  it("makes a partner reply with the staff member's first name", () => {
    const href = replyLink({ id: 42, name: "Ravi Kumar", mobile: "9876543210", source: "partner", projectName: null, plotNo: null }, "Priya Sharma", leadFollowUp)!;
    const text = decodeURIComponent(href.split("?text=")[1]!);
    expect(href.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    expect(text).toContain("Hi Ravi, this is Priya");
    expect(text).toContain("Channel Partner");
    expect(text).toContain("L-1042");
  });
});

describe("settings checks", () => {
  it("accepts the samples", () => {
    expect(CONTENT_CHECKS.site!(siteSettings as never)).toBeNull();
    expect(CONTENT_CHECKS.leadFollowUp!(leadFollowUp as never)).toBeNull();
  });
  it("rejects a bad partner email, delay or WhatsApp number", () => {
    expect(CONTENT_CHECKS.leadFollowUp!({ ...leadFollowUp, partnerEmail: "nope" } as never)).toMatch(/Partner enquiries email/);
    expect(CONTENT_CHECKS.leadFollowUp!({ ...leadFollowUp, afterEnquiry: { ...leadFollowUp.afterEnquiry, delaySecs: 60 } } as never)).toMatch(/Delay/);
    expect(CONTENT_CHECKS.site!({ ...siteSettings, whatsapp: "+91 81225" } as never)).toMatch(/WhatsApp/);
    expect(CONTENT_CHECKS.site!({ ...siteSettings, email: "sales" } as never)).toMatch(/email/);
  });
});

describe("who may work leads", () => {
  const roles: Role[] = ["admin", "sales", "viewer", "user"];
  const table = (module: "crm" | "enquiries", level: "view" | "status" | "edit") => roles.filter((r) => can(r, module, level));
  it("sees leads in the CRM", () => expect(table("crm", "view")).toEqual(["admin", "sales", "viewer"]));
  it("changes stages, adds notes and replies on WhatsApp", () => expect(table("crm", "edit")).toEqual(["admin", "sales"]));
  it("sees the Enquiries page and changes its status", () => {
    expect(table("enquiries", "view")).toEqual(["admin", "sales"]);
    expect(table("enquiries", "status")).toEqual(["admin", "sales"]);
  });
});
