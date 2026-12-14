# Shri Gurukeshav Projects website

Public website for Shri Gurukeshav Projects, rebuilt from the Claude design export in `design/`.

Built with Next.js (App Router), React, TypeScript (strict) and Tailwind CSS. Sign-in and roles use Supabase Auth;
all other content still comes from the sample data in `src/data`. Without Supabase settings the site still runs, and
`/login` says sign-in isn't set up yet.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install        # once
npm run dev        # development server at http://localhost:3000
```

For a production build:

```bash
npm run build
npm start          # http://localhost:3000
```

## Checks

```bash
npm run lint       # ESLint (Next.js, React, accessibility and TypeScript rules)
npm run typecheck  # TypeScript, strict mode
npm test           # unit tests (Vitest): permission table, sign-in redirects
npm run build      # production build
npm run check      # all four in a row
npm run test:db    # database tests (needs Docker and `npx supabase start`)
```

## Folders

| Folder | What is in it |
|---|---|
| `design/` | The original design export. Reference only: never edited, built, linted or type-checked. |
| `public/img/` | Web-compressed copies of the design images and video. Rebuild with `npm run media` (add `-- --force` to redo all). |
| `src/app/` | Routes. `(site)/` holds the public pages with the site header and footer; `admin/` is the staff area with its own frame. Also the root layout, fonts and `globals.css` (colour and font theme). |
| `src/proxy.ts` | Runs before each request: refreshes the sign-in session and sends signed-out visitors from `/account` and `/admin` to `/login`. |
| `src/modules/auth/` | Sign-in (email code), session, roles and **the permission table** (`permissions.ts`). |
| `src/modules/account/` | Customer dashboard (`/account`). |
| `src/modules/admin/` | Staff area (`/admin`) for admin, sales and viewer: one set of pages, filtered by permission. |
| `supabase/` | Migrations (tables, Row Level Security), database tests, email template and local config. |
| `src/components/` | Reusable UI: `layout/` (header, footer), `ui/` (buttons, cards), `home/`, `projects/`, `forms/`. |
| `src/data/` | Typed sample content. Replace with database data later. |
| `src/types/` | TypeScript types for all content. |
| `src/lib/content/` | The only place pages read content from. Swap these functions to Supabase queries later. |
| `src/lib/supabase/` | Supabase browser and server clients (inactive until env vars are set). |
| `docs/SUPABASE-SETUP.md` | Step by step: create the Supabase project, run the migrations, make the first admin. |
| `docs/VERIFY-BEFORE-LAUNCH.md` | Sample prices, approvals, RERA numbers, testimonials and legal text to check before going live. |

## Theme

All colours, fonts and shadows from the design are CSS variables in `src/app/globals.css`, exposed to Tailwind
through `@theme` (for example `bg-surface`, `text-muted`, `border-line`, `bg-brand`, `text-gold`, `font-display`,
`shadow-lift`). Dark mode uses the same names with dark values, so components rarely need `dark:` classes.

## Sign-in and roles

Set-up steps, including how to make the first admin: [docs/SUPABASE-SETUP.md](docs/SUPABASE-SETUP.md).

| Role | Signs in at | Lands on | Can do |
|---|---|---|---|
| Customer (`user`) | `/login` | `/account` | Own dashboard and profile. Every new sign-up gets this role. |
| Viewer | `/login` | `/admin` | View dashboard, projects, plots, CRM |
| Sales | `/login` | `/admin` | View most modules, change plot and enquiry status, full CRM |
| Super admin (`admin`) | `/login` | `/admin` | Everything, and the only role that can change roles |

- **One place for permissions:** `src/modules/auth/permissions.ts`, copied from the design. `npm run db:permissions`
  writes the database copy as a new migration; `npm test` fails if they differ.
- **Checked three times:** each page and server action checks the role on the server (`src/modules/auth/session.ts`),
  and the database checks again with Row Level Security. Hiding a menu item is only a convenience.
- **Roles can't be self-edited:** `user_roles` has no insert/update/delete rights for anyone; the only way to change a
  role is the database function `set_user_role()`, which accepts admins only and never removes the last admin.
- **No secret key:** the website uses only the publishable key and each visitor's own session.

## Connecting the rest of the content (later)

1. Create tables that match the types in `src/types/content.ts`, with Row Level Security that uses
   `public.authorize('module', 'level')`.
2. Change the functions in `src/lib/content/index.ts` to query Supabase with `getSupabaseServerClient()`.
3. Replace the demo submit handlers in `src/components/forms/` with Server Actions that insert rows, and remove `DemoNotice`.
4. Build each admin module's screens in `src/modules/admin/` (they show "Coming in a later step" until then).

`.env.local` and other real env files are ignored by Git.

## Build stages

- [x] 1. Project setup, theme, header, footer and Home page
- [x] 2. Projects list, project detail and plot layout explorer
- [x] 3. Calculators and forms
- [x] 4. All remaining pages

All public pages are built. Sign-in, roles, the customer dashboard and the staff area are in place; the staff
modules other than Dashboard and Users get their screens when their tables are added.
