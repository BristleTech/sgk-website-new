/**
 * ADMIN EDITOR OPTIONS per content key: fixed choices, locked fields and
 * fixed-length lists. The server checks the same choices when saving.
 */
import { SOCIAL_NAMES } from "@/lib/social";
import type { Choices } from "./shape";

export type ContentRules = { choices?: Choices; locked?: string[]; fixedLength?: boolean };

export const PROJECT_STATUSES = ["ongoing", "upcoming", "completed", "sold out"] as const;
export const APPROVALS = ["DTCP", "BMRDA", "RERA", "Municipal"] as const;
export const FACINGS = ["East", "West", "North", "South", "North-East", "North-West"] as const;
export const PLOT_STATUSES = ["available", "hold", "sold"] as const;
export const ROAD_WIDTHS = [30, 40] as const;

export const CONTENT_RULES: Record<string, ContentRules> = {
  faqs: { choices: { category: ["Buying", "Loans", "Legal", "Site visits", "NRI"] } },
  home: { choices: { "stats.icon": ["project", "family", "plot", "area"] } },
  // These pages exist as fixed addresses: their slugs can't change and none can be added or removed.
  legalPages: { locked: ["slug"], fixedLength: true },
  opportunities: { locked: ["slug"], fixedLength: true },
  site: { choices: { "social.name": SOCIAL_NAMES } },
};

/** Rules for a project's details (Admin > Projects). */
export const PROJECT_RULES: ContentRules = {
  choices: { status: [...PROJECT_STATUSES], approval: [...APPROVALS] },
  locked: ["id", "slug", "sortOrder"],
};
