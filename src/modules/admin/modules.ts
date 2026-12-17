/**
 * THE STAFF AREA'S MODULES: menu label and address for each permission module,
 * in the design's menu order (ADMIN_NAV). The menu shows only the modules the
 * signed-in role may open (see src/modules/auth/permissions.ts).
 *
 * Addresses follow the design: Plots, Pricing, 3D studio, Media and Documents
 * belong to a project, so they open for `pid` (the first project) and switch
 * project with the project tabs. "built" is false for screens that still need
 * file uploads.
 */
import { calculatorsLive } from "@/lib/tools";
import type { Module } from "@/modules/auth/permissions";

export type AdminModule = { module: Exclude<Module, "account">; label: string; slug: string; built: boolean; about: string; href: (pid: string) => string };

const fixed = (path: string) => () => path;

export const ADMIN_MODULES: AdminModule[] = [
  { module: "dash", label: "Dashboard", slug: "", built: true, about: "Live counts from the same data the website reads.", href: fixed("/admin") },
  { module: "projects", label: "Projects", slug: "projects", built: true, about: "Project details, location, story and approvals.", href: fixed("/admin/projects") },
  { module: "plots", label: "Plots", slug: "plots", built: true, about: "The plot editor: sizes, facing and status.", href: (pid) => `/admin/projects/${pid}/plots` },
  { module: "pricing", label: "Pricing", slug: "pricing", built: true, about: "Rate per sq ft for every plot; prices follow.", href: (pid) => `/admin/projects/${pid}/plots?view=pricing` },
  { module: "studio", label: "3D studio", slug: "studio", built: true, about: "Pins on the website's layout picture: entrance, park, nearby places.", href: (pid) => `/admin/projects/${pid}/3d` },
  { module: "media", label: "Media", slug: "media", built: true, about: "Project photos, videos and the drone panorama.", href: (pid) => `/admin/projects/${pid}?tab=media` },
  { module: "documents", label: "Documents", slug: "documents", built: true, about: "Title deeds, EC, brochures and RERA certificates.", href: (pid) => `/admin/projects/${pid}?tab=documents` },
  { module: "areaRates", label: "Area rates", slug: "area-rates", built: true, about: "Typed in by staff. Each number shows its source and date on the pincode lookup.", href: fixed("/admin/area-rates") },
  { module: "calculators", label: "Calculators", slug: "calculators", built: calculatorsLive, about: "Stamp duty, charges and loan defaults.", href: fixed("/admin/calculators") },
  { module: "crm", label: "CRM", slug: "crm", built: true, about: "Leads from every website form land here, given in turn to the Sales team.", href: fixed("/admin/crm") },
  { module: "enquiries", label: "Enquiries", slug: "enquiries", built: true, about: "Partner, JD / JV land and investment enquiries.", href: fixed("/admin/enquiries") },
  { module: "users", label: "Users", slug: "users", built: true, about: "Website users, partners, staff and roles.", href: fixed("/admin/users") },
  { module: "content", label: "Content", slug: "content", built: true, about: "Website text from the CMS. Order here is the order on the website.", href: fixed("/admin/content") },
  { module: "careers", label: "Careers", slug: "careers", built: true, about: "Job and internship openings.", href: fixed("/admin/careers") },
  { module: "settings", label: "Settings", slug: "settings", built: true, about: "Phone, WhatsApp, email, address and social links. Every page reads these, so a change here shows everywhere at once.", href: fixed("/admin/settings") },
  { module: "audit", label: "Audit log", slug: "audit", built: true, about: "Every change made in the admin.", href: fixed("/admin/audit") },
];

export const adminHref = (m: AdminModule, pid = "") => m.href(pid);
export const moduleBySlug = (slug: string) => ADMIN_MODULES.find((m) => m.slug === slug && slug !== "");
export const moduleByKey = (module: Module) => ADMIN_MODULES.find((m) => m.module === module);
