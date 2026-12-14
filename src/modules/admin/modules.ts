/**
 * THE STAFF AREA'S MODULES: menu label and address for each permission module,
 * in the design's menu order (ADMIN_NAV). The menu shows only the modules the
 * signed-in role may open (see src/modules/auth/permissions.ts).
 * "built" marks modules that have real screens; the others show a placeholder
 * until their tables exist.
 */
import type { Module } from "@/modules/auth/permissions";

export type AdminModule = { module: Exclude<Module, "account">; label: string; slug: string; built: boolean; about: string };

export const ADMIN_MODULES: AdminModule[] = [
  { module: "dash", label: "Dashboard", slug: "", built: true, about: "Your role and what you can do." },
  { module: "projects", label: "Projects", slug: "projects", built: false, about: "Project details, location, story and approvals." },
  { module: "plots", label: "Plots", slug: "plots", built: false, about: "The plot editor: sizes, facing and status." },
  { module: "pricing", label: "Pricing", slug: "pricing", built: false, about: "Rates and premiums for every plot." },
  { module: "studio", label: "3D studio", slug: "studio", built: false, about: "3D models for the layout explorer." },
  { module: "media", label: "Media", slug: "media", built: false, about: "Project photos, videos and the drone panorama." },
  { module: "documents", label: "Documents", slug: "documents", built: false, about: "Title deeds, EC, brochures and RERA certificates." },
  { module: "areaRates", label: "Area rates", slug: "area-rates", built: false, about: "Guidance values and market rates for the pincode tool." },
  { module: "calculators", label: "Calculators", slug: "calculators", built: false, about: "Stamp duty, charges and loan defaults." },
  { module: "crm", label: "CRM", slug: "crm", built: false, about: "Leads, hold requests and site visits." },
  { module: "enquiries", label: "Enquiries", slug: "enquiries", built: false, about: "Messages from the website's forms." },
  { module: "users", label: "Users", slug: "users", built: true, about: "Website users, staff and roles." },
  { module: "content", label: "Content", slug: "content", built: false, about: "Website text: hero, FAQ, testimonials and more." },
  { module: "careers", label: "Careers", slug: "careers", built: false, about: "Job and internship openings." },
  { module: "settings", label: "Settings", slug: "settings", built: false, about: "Phone, WhatsApp, email and social links." },
  { module: "audit", label: "Audit log", slug: "audit", built: false, about: "Every change made in the admin." },
];

export const adminHref = (m: AdminModule) => (m.slug ? `/admin/${m.slug}` : "/admin");
export const moduleBySlug = (slug: string) => ADMIN_MODULES.find((m) => m.slug === slug && slug !== "");
