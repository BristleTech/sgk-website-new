/**
 * ROLES AND PERMISSIONS: the one place that says who may do what.
 *
 * Copied from the design (design/index.html, `ROLES` and `PERM`), plus the
 * customer role "user", which only has the customer dashboard.
 *
 * Levels, from least to most:
 *   view   - may open the module and read it
 *   status - view, and change a status only (e.g. sales mark a plot "on hold")
 *   edit   - full access
 * A module missing from a role's list means "no access".
 *
 * The same table is copied into the database (table public.role_permissions)
 * so Row Level Security can use it. After changing anything here, run
 *   npm run db:permissions
 * to write a new migration. A test (permissions.test.ts) fails if the two differ.
 *
 * Keep this file free of imports: the generator script and the browser both load it.
 */

export const ROLES = ["admin", "sales", "viewer", "user"] as const;
export type Role = (typeof ROLES)[number];

/** Roles that use the staff area (/admin). Everyone else is a customer. */
export const STAFF_ROLES = ["admin", "sales", "viewer"] as const satisfies readonly Role[];
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Super admin",
  sales: "Sales",
  viewer: "Viewer",
  user: "Customer",
};

export const LEVELS = ["view", "status", "edit"] as const;
export type Level = (typeof LEVELS)[number];

export const MODULES = [
  // Staff area (/admin), in the design's menu order.
  "dash",
  "projects",
  "plots",
  "pricing",
  "studio",
  "media",
  "documents",
  "areaRates",
  "calculators",
  "crm",
  "enquiries",
  "users",
  "content",
  "careers",
  "settings",
  "audit",
  // Customer area (/account).
  "account",
] as const;
export type Module = (typeof MODULES)[number];

/** Who may do what. Matches the design's PERM table exactly for staff. */
export const PERMISSIONS: Record<Role, Partial<Record<Module, Level>>> = {
  admin: {
    dash: "edit",
    projects: "edit",
    plots: "edit",
    pricing: "edit",
    studio: "edit",
    media: "edit",
    documents: "edit",
    crm: "edit",
    audit: "edit",
    areaRates: "edit",
    calculators: "edit",
    users: "edit",
    content: "edit",
    careers: "edit",
    settings: "edit",
    enquiries: "edit",
  },
  sales: {
    dash: "view",
    projects: "view",
    plots: "status",
    pricing: "view",
    media: "view",
    documents: "view",
    crm: "edit",
    enquiries: "status",
  },
  viewer: {
    dash: "view",
    projects: "view",
    plots: "view",
    crm: "view",
  },
  user: {
    account: "edit",
  },
};

export const isRole = (v: unknown): v is Role => typeof v === "string" && (ROLES as readonly string[]).includes(v);
export const isStaff = (role: Role | null | undefined): role is StaffRole => !!role && (STAFF_ROLES as readonly string[]).includes(role);

/** The role's level for a module, or null for no access. */
export const levelFor = (role: Role | null | undefined, module: Module): Level | null => (role ? (PERMISSIONS[role][module] ?? null) : null);

/** True when the role has at least `level` on the module. */
export function can(role: Role | null | undefined, module: Module, level: Level = "view"): boolean {
  const has = levelFor(role, module);
  return has !== null && LEVELS.indexOf(has) >= LEVELS.indexOf(level);
}

/** Where a role lands after signing in. */
export const homeFor = (role: Role): string => (isStaff(role) ? "/admin" : "/account");
