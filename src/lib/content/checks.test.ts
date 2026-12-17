import { describe, expect, it } from "vitest";
import { homeContent } from "@/data/home";
import { CONTENT_CHECKS, isSitePicture } from "./checks";
import { socialLinkProblem } from "@/lib/social";
import type { Json } from "./shape";

describe("home page pictures", () => {
  const check = CONTENT_CHECKS.home!;
  const home = (v: unknown) => check(v as Json);

  it("passes the sample home page", () => expect(home(homeContent)).toBeNull());
  const slide = (src: string) => ({ id: "a", title: "T", text: "", media: { kind: "image", src, alt: "" } });

  it("accepts the website's own pictures and admin uploads", () => {
    expect(isSitePicture("/img/hero-gate.jpg")).toBe(true);
    expect(isSitePicture("/media/d0e78e4eedd771e999703233.webp")).toBe(true);
    expect(home({ heroSlides: [slide("/media/abc.png"), { id: "p", title: "", text: "", media: { kind: "plan" } }] })).toBeNull();
  });

  it("refuses an empty picture, an outside link or a typo", () => {
    expect(home({ heroSlides: [slide("")] })).toMatch(/Hero slide 1/);
    expect(home({ heroSlides: [slide("/img/a.jpg"), slide("https://example.com/x.jpg")] })).toMatch(/Hero slide 2/);
    expect(home({ featuredSlides: [{ kind: "image", src: "img/a.jpg", caption: "" }] })).toMatch(/Featured slide 1/);
    expect(home({ featuredSlides: [{ kind: "video", src: "/img/v.mp4", poster: "", caption: "" }] })).toMatch(/Featured slide 1/);
  });
});

describe("social media links", () => {
  const site = (social: unknown) => CONTENT_CHECKS.site!({ social } as Json);
  const row = (name: string, url: string, enabled = true) => ({ name, url, enabled });

  it("accepts real page links, and empty links that are switched off", () => {
    expect(socialLinkProblem("Instagram", "https://www.instagram.com/shrigurukeshavprojects/")).toBeNull();
    expect(socialLinkProblem("WhatsApp", "https://wa.me/918122544644")).toBeNull();
    expect(site([row("YouTube", "https://youtube.com/@sgk"), row("LinkedIn", "", false)])).toBeNull();
  });

  it("refuses wrong sites, bare home pages, http and empty links that are on", () => {
    expect(socialLinkProblem("Instagram", "https://example.com/x")).toMatch(/isn't an Instagram link/);
    expect(socialLinkProblem("LinkedIn", "https://www.linkedin.com/")).toMatch(/your own LinkedIn page/);
    expect(socialLinkProblem("Facebook", "http://facebook.com/sgk")).toMatch(/https/);
    expect(socialLinkProblem("Instagram", "https://instagram.com.evil.example/x")).toMatch(/isn't/);
    expect(site([row("X", "", true)])).toMatch(/Paste the X link/);
    expect(site([row("X", "https://x.com/a"), row("X", "https://x.com/b")])).toMatch(/twice/);
  });
});
