/**
 * DATABASE TABLES (PostgreSQL, through Drizzle ORM).
 *
 * After changing anything here, run `npm run db:generate` to write a new
 * migration into drizzle/, then `npm run db:migrate` to apply it.
 *
 * Sign-in:   users, sessions, login_codes, role_changes
 * Leads:     leads (every website form), lead_notes
 * Content:   projects, plots, site_content (every other piece of website content)
 * History:   audit_log (every change made in the admin)
 */
import { sql } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, pgEnum, pgTable, primaryKey, real, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Landmark, Project } from "@/types/content";

export const appRole = pgEnum("app_role", ["admin", "sales", "viewer", "user"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Always stored in lower case. */
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull().default(""),
  /** 10 digits, no country code. */
  mobile: text("mobile").unique(),
  role: appRole("role").notNull().default("user"),
  consentAt: timestamp("consent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastSignInAt: timestamp("last_sign_in_at", { withTimezone: true }),
});

/** One row per signed-in browser. The id is the SHA-256 of the cookie's token, never the token itself. */
export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** The latest emailed sign-in code for an email (hashed). New accounts keep their sign-up details here until the code is verified. */
export const loginCodes = pgTable("login_codes", {
  email: text("email").primaryKey(),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  attempts: integer("attempts").notNull().default(0),
  signup: jsonb("signup").$type<{ fullName: string; mobile: string } | null>(),
});

export const roleChanges = pgTable("role_changes", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  oldRole: appRole("old_role").notNull(),
  newRole: appRole("new_role").notNull(),
  changedBy: uuid("changed_by").references(() => users.id, { onDelete: "set null" }),
  changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Every website form creates a lead. Extra answers (location, visit date, message ...) go in details. */
export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    source: text("source").notNull(),
    name: text("name").notNull(),
    mobile: text("mobile").notNull(),
    email: text("email"),
    projectSlug: text("project_slug"),
    plotNo: integer("plot_no"),
    stage: text("stage").notNull().default("New"),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    followUp: date("follow_up"),
    details: jsonb("details").$type<Record<string, string>>().notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("leads_created_idx").on(t.createdAt), index("leads_stage_idx").on(t.stage), index("leads_mobile_idx").on(t.mobile)],
);

export const leadNotes = pgTable(
  "lead_notes",
  {
    id: serial("id").primaryKey(),
    leadId: integer("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    text: text("text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("lead_notes_lead_idx").on(t.leadId)],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: serial("id").primaryKey(),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    /** e.g. "lead", "user". */
    entity: text("entity").notNull(),
    entityId: text("entity_id").notNull(),
    summary: text("summary").notNull(),
  },
  (t) => [index("audit_at_idx").on(t.at)],
);

/**
 * Projects. The whole Project (see src/types/content.ts) is kept in data, so
 * the website and the admin share one shape; slug, order and published are
 * columns because pages look projects up and sort them by these.
 */
export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
  data: jsonb("data").$type<Project>().notNull(),
  /** Places shown on the layout explorer's aerial view. */
  landmarks: jsonb("landmarks").$type<Landmark[]>().notNull().default(sql`'[]'::jsonb`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One row per plot. Price is always rate per sq ft × sq ft. */
export const plots = pgTable(
  "plots",
  {
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade", onUpdate: "cascade" }),
    no: integer("no").notNull(),
    status: text("status").notNull().default("available"),
    facing: text("facing").notNull(),
    width: real("width").notNull(),
    depth: real("depth").notNull(),
    sqft: integer("sqft").notNull(),
    roadWidth: integer("road_width").notNull(),
    corner: boolean("corner").notNull().default(false),
    park: boolean("park").notNull().default(false),
    ratePerSqft: integer("rate_per_sqft").notNull(),
    price: integer("price").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.no] })],
);

/**
 * Every other piece of website content, one row per key (see
 * src/lib/content/keys.ts): site settings, home page, FAQs, testimonials,
 * calculators, area rates, About pages, partners, careers, legal pages ...
 * A missing row means "use the sample in src/data".
 */
export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
});
