import { describe, expect, it } from "vitest";
import { afterSignIn, cleanNext } from "./redirects";

describe("cleanNext", () => {
  it("keeps paths on this site", () => {
    expect(cleanNext("/projects/timmiri-township/documents")).toBe("/projects/timmiri-township/documents");
    expect(cleanNext("/account?tab=profile")).toBe("/account?tab=profile");
  });
  it.each(["//evil.com", "https://evil.com", "/\\evil.com", "\\\\evil.com", "evil.com", "", null, 42, "/\u0000x", ["/a"]])("rejects %j", (v) => {
    expect(cleanNext(v)).toBeNull();
  });
});

describe("afterSignIn", () => {
  it("defaults: customers to /account, staff to /admin", () => {
    expect(afterSignIn("user", null)).toBe("/account");
    for (const r of ["admin", "sales", "viewer"] as const) expect(afterSignIn(r, undefined)).toBe("/admin");
  });
  it("follows a public next for anyone", () => {
    expect(afterSignIn("user", "/projects/x/documents")).toBe("/projects/x/documents");
    expect(afterSignIn("sales", "/partners")).toBe("/partners");
  });
  it("never sends a customer into /admin", () => {
    expect(afterSignIn("user", "/admin/users")).toBe("/account");
    expect(afterSignIn("user", "/administrator")).toBe("/administrator");
  });
  it("sends staff to /admin instead of /account", () => {
    expect(afterSignIn("viewer", "/account?tab=profile")).toBe("/admin");
    expect(afterSignIn("admin", "/admin/users")).toBe("/admin/users");
  });
  it("ignores /login and unsafe next values", () => {
    expect(afterSignIn("user", "/login?next=/x")).toBe("/account");
    expect(afterSignIn("admin", "//evil.com")).toBe("/admin");
  });
});
