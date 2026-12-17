# Shri Gurukeshav Projects website

Public website and staff admin for Shri Gurukeshav Projects, rebuilt from the Claude design export in `design/`.

Built with Next.js (App Router), React, TypeScript (strict), Tailwind CSS and PostgreSQL (Drizzle ORM), for a
Hostinger VPS. Everything the website shows (projects, plots, prices, page text, settings, jobs, area rates and
calculator settings) is read from the database and edited in the staff admin; sign-in, roles, leads from the website's
forms, the CRM and the audit log use it too. The samples in `src/data` are loaded by `npm run db:seed` and are
used as a fallback for any section never saved in the admin.

## Run it

You need Node.js 20.9 or newer, and Docker Desktop for the local database.

```bash
npm install                    # once
npm run db:up                  # start PostgreSQL (docker-compose.yml)
npm run db:migrate             # create or update the tables
npm run db:seed                # once: load the sample projects and plots
npm run make-admin -- you@example.com "Your Name"   # once: your Super admin account
npm run dev                    # http://localhost:3000
```

Copy `.env.example` to `.env.local` first. In development, sign-in codes and new-lead emails are printed in the
terminal. Full set-up, including the VPS, email and backups: [docs/DATABASE.md](docs/DATABASE.md).

Without `DATABASE_URL` the public site still runs; `/login` says sign-in is coming soon and forms say they are offline.

## Checks

```bash
npm run lint       # ESLint (Next.js, React, accessibility and TypeScript rules)
npm run typecheck  # TypeScript, strict mode
npm test           # unit tests (Vitest): permission table, sign-in redirects, lead helpers, content checks
npm run build      # production build
npm run check      # all four in a row
```

## Database commands

```bash
npm run db:up          # start the local PostgreSQL in Docker
npm run db:generate    # after editing src/db/schema.ts: write a new migration into drizzle/
npm run db:migrate     # apply migrations (also on the server, on every deploy)
npm run db:seed        # load the sample projects and plots if there are none (--force replaces them all)
npm run make-admin -- someone@example.com "Name"   # make someone Super admin
```

## Folders

| Folder | What is in it |
|---|---|
| `design/` | The original design export. Reference only: never edited, built, linted or type-checked. |
| `public/img/` | Web-compressed copies of the design images and video. Rebuild with `npm run media` (add `-- --force` to redo all). |
| `src/app/` | Routes. `(site)/` holds the public pages with the site header and footer; `admin/` is the staff area with its own frame. Also the root layout, fonts and `globals.css` (colour and font theme). |
| `src/proxy.ts` | Runs before each request: sends visitors without a session from `/account` and `/admin` to `/login`. |
| `src/db/` | Database tables (`schema.ts`) and connection. Migrations are in `drizzle/`. |
| `src/modules/auth/` | Sign-in (email code), sessions, roles and **the permission table** (`permissions.ts`). |
| `src/modules/leads/` | Website form submissions (`submit.ts`), CRM and Enquiries pages and their actions. |
| `src/modules/account/` | Customer dashboard (`/account`). |
| `src/modules/admin/` | Staff area (`/admin`): dashboard, users, audit log, menu and shared admin pieces. |
| `src/components/` | Reusable UI: `layout/` (header, footer), `ui/` (buttons, cards), `home/`, `projects/`, `forms/`. |
| `src/data/` | Typed sample content. Seeds the database, and is the fallback for sections never saved in the admin. Its shape is also what the admin editor follows. |
| `src/types/` | TypeScript types for all content. |
| `src/lib/content/` | The only place pages read content from (database, cached). `keys.ts` lists every editable section; `shape.ts` checks saves. |
| `src/modules/content/` | The admin's content editor (`ShapeEditor.tsx`) and its save actions. |
| `src/modules/projects/` | Admin Projects, Plots and Pricing: screens, data and actions. |
| `scripts/` | `migrate.mjs`, `make-admin.mjs`, `seed.mts`, `optimize-media.mjs`. |
| `docs/DATABASE.md` | Database, sign-in, email, VPS set-up and backups. |
| `docs/WHATSAPP.md` | Enquiry follow-up: WhatsApp redirect, staff replies, who can do what, free wa.me vs the paid API. |
| `docs/VERIFY-BEFORE-LAUNCH.md` | Sample prices, approvals, RERA numbers, testimonials and legal text to check before going live. |

## Theme

All colours, fonts and shadows from the design are CSS variables in `src/app/globals.css`, exposed to Tailwind
through `@theme` (for example `bg-surface`, `text-muted`, `border-line`, `bg-brand`, `text-gold`, `font-display`,
`shadow-lift`). The site has one light theme; there is no dark mode.

## Sign-in and roles

Everyone signs in at `/login` with a 6-digit code sent by email. Details: [docs/DATABASE.md](docs/DATABASE.md).

| Role | Lands on | Can do |
|---|---|---|
| Customer (`user`) | `/account` | Own dashboard and profile. Every new sign-up gets this role. |
| Viewer | `/admin` | View dashboard, projects, plots, CRM |
| Sales | `/admin` | View most modules, change plot and enquiry status, full CRM |
| Super admin (`admin`) | `/admin` | Everything, and the only role that can change roles |

- **One place for permissions:** `src/modules/auth/permissions.ts`, copied from the design. `npm test` fails if it
  stops matching the design.
- **Checked on the server:** each page and server action reads the role from the database and checks it
  (`src/modules/auth/session.ts`). Hiding a menu item is only a convenience.
- **Roles can't be self-edited:** only a Super admin can change a role, the last Super admin can't be removed, and
  every change is in the audit log.

## Admin modules

The admin uses the design's own look and class names: `src/app/admin/design.css` is generated from
`design/index.html` by `node scripts/design/build-admin-css.mjs` (every rule scoped under `.sgk-admin`).
Run it again if the design export changes; don't edit the generated file by hand.

| Module | State |
|---|---|
| Dashboard | Leads today, visits this week, plots sold, plots on hold, inventory by project, newest leads, recent changes |
| CRM | Leads: stage bar (New › Contacted › Visit scheduled › Visited › Negotiation › Hold › Lost), quick filters, board or list, Move to on each card, New lead, CSV; Site visits calendar (week / day); Plots on hold |
| Lead page (/admin/crm/123) | Call / WhatsApp / email, every answer, stage, given to, follow-up, notes, history |
| Enquiries | Channel Partner, JD / JV and investment enquiries with every answer; status changes |
| Users | Website users, Partners (Channel Partner applications), Staff and roles |
| Audit log | Every change made in the admin: record type filter, search, CSV; a project's History button opens its own entries |
| Projects | List with plot counts by status, search, Live / Draft filter, CSV, New project |
| Project editor (/admin/projects/p1) | Basics (with map pin), Story blocks, Amenities and connectivity, Media (gallery), Plots, Documents, SEO; Preview, History, Publish / Unpublish, delete |
| Plot editor (/admin/projects/p1/plots) | Canvas: click, shift-click or drag a box to select; edit one plot or bulk edit facing, rate, status; add and delete plots; CSV export. Sales may only move status available → hold → available or sold |
| Pricing (…/plots?view=pricing) | Rate per sq ft per plot, or for a group (all, available, corner, park, by facing); price = rate × sq ft |
| Settings | Contact details, menus, social links, branch offices, site-visit times, enquiry follow-up |
| Content | Home page, FAQ, testimonials, About book, MD's note, partner programmes and logos, opportunities, insights, legal pages. Lists show as a table with Edit, ↑, ✕, CSV and New |
| Careers | Openings and the careers intro |
| Area rates | Pincode guidance values, market ranges, trends and their sources. New areas need only the pincode: the map location is found on save |
| Calculators | Stamp duty and charges by state, plot premiums, loan defaults |
| Not yet | 3D studio, file uploads (layout image, DXF / GeoJSON, gallery files, document files), hold requests with expiry, plot view counts, CSV import, price history |

Every save is checked on the server (same fields and kinds of value as the sample, fixed choices, no script links),
recorded in the audit log, and shown on the website at once. "Restore sample" removes a saved section.

## Next steps

1. File uploads stored on the VPS: Media (photos, videos), Documents (brochures, approvals), careers resumes.
2. Customer account: shortlist, site-visit bookings, plot hold requests.
3. VPS deploy: Nginx, PM2, SSL, backups, GitHub Actions.
4. Project websites, reading the same database.

`.env.local` and other real env files are ignored by Git.
