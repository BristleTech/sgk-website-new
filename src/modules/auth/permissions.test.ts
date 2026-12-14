/**
 * The permission table must (1) match the design exactly and (2) match the
 * database copy written by `npm run db:permissions`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { can, homeFor, isStaff, levelFor, MODULES, PERMISSIONS, ROLES, type Role } from "./permissions";

// Copied from design/index.html (const PERM). Do not edit unless the design changes.
const DESIGN_PERM = {
  admin: { dash: "edit", projects: "edit", plots: "edit", pricing: "edit", studio: "edit", media: "edit", documents: "edit", crm: "edit", audit: "edit", areaRates: "edit", calculators: "edit", users: "edit", content: "edit", careers: "edit", settings: "edit", enquiries: "edit" },
  sales: { dash: "view", projects: "view", plots: "status", pricing: "view", media: "view", documents: "view", crm: "edit", enquiries: "status" },
  viewer: { dash: "view", projects: "view", plots: "view", crm: "view" },
};

describe("permissions", () => {
  it("staff permissions match the design's PERM table", () => {
    expect(PERMISSIONS.admin).toEqual(DESIGN_PERM.admin);
    expect(PERMISSIONS.sales).toEqual(DESIGN_PERM.sales);
    expect(PERMISSIONS.viewer).toEqual(DESIGN_PERM.viewer);
  });

  it("the design's PERM table is still the one in design/index.html", () => {
    const html = readFileSync(join(process.cwd(), "design", "index.html"), "utf8");
    const block = html.match(/const PERM = \{([\s\S]*?)\n\};/)?.[1] ?? "";
    for (const role of ["admin", "sales", "viewer"] as const) {
      const line = block.match(new RegExp(`${role}:\\s*\\{([^}]*)\\}`))?.[1] ?? "";
      const parsed = Object.fromEntries([...line.matchAll(/(\w+): "(\w+)"/g)].map((m) => [m[1], m[2]]));
      expect(parsed).toEqual(DESIGN_PERM[role]);
    }
  });

  it("customers only have their account; staff never have it", () => {
    expect(PERMISSIONS.user).toEqual({ account: "edit" });
    for (const r of ["admin", "sales", "viewer"] as const) expect(levelFor(r, "account")).toBeNull();
  });

  it("only admin can edit users", () => {
    const editors = ROLES.filter((r) => can(r, "users", "edit"));
    expect(editors).toEqual(["admin"]);
  });

  it("levels are ordered view < status < edit", () => {
    expect(can("sales", "plots", "view")).toBe(true);
    expect(can("sales", "plots", "status")).toBe(true);
    expect(can("sales", "plots", "edit")).toBe(false);
    expect(can("viewer", "crm", "status")).toBe(false);
    expect(can(null, "dash")).toBe(false);
  });

  it("every role lands in the right home", () => {
    const homes = Object.fromEntries(ROLES.map((r) => [r, homeFor(r)]));
    expect(homes).toEqual({ admin: "/admin", sales: "/admin", viewer: "/admin", user: "/account" });
    expect(ROLES.filter((r: Role) => isStaff(r))).toEqual(["admin", "sales", "viewer"]);
  });

  it("only known modules are used", () => {
    for (const r of ROLES) for (const m of Object.keys(PERMISSIONS[r])) expect(MODULES).toContain(m);
  });

  it("the newest database seed migration matches this table", () => {
    const dir = join(process.cwd(), "supabase", "migrations");
    const latest = readdirSync(dir)
      .filter((f) => f.endsWith("_role_permissions_seed.sql"))
      .sort()
      .at(-1);
    expect(latest, "run npm run db:permissions").toBeTruthy();
    const sql = readFileSync(join(dir, latest!), "utf8");
    const rows = [...sql.matchAll(/\('(\w+)', '(\w+)', '(\w+)'\)/g)].map((m) => `${m[1]}.${m[2]}=${m[3]}`).sort();
    const expected = ROLES.flatMap((r) => Object.entries(PERMISSIONS[r]).map(([m, l]) => `${r}.${m}=${l}`)).sort();
    expect(rows, "permissions.ts changed: run npm run db:permissions").toEqual(expected);
  });
});
