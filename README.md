# Shri Gurukeshav Projects website

Public website for Shri Gurukeshav Projects, rebuilt from the Claude design export in `design/`.

Built with Next.js (App Router), React, TypeScript (strict) and Tailwind CSS. Supabase is prepared but not connected:
the site runs entirely on the sample data in `src/data`.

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
npm run build      # production build
npm run check      # all three in a row
```

## Folders

| Folder | What is in it |
|---|---|
| `design/` | The original design export. Reference only: never edited, built, linted or type-checked. |
| `public/img/` | Web-compressed copies of the design images and video. Rebuild with `npm run media` (add `-- --force` to redo all). |
| `src/app/` | Pages (routes), the root layout, fonts and `globals.css` (colour and font theme). |
| `src/components/` | Reusable UI: `layout/` (header, footer), `ui/` (buttons, cards), `home/`, `projects/`, `forms/`. |
| `src/data/` | Typed sample content. Replace with database data later. |
| `src/types/` | TypeScript types for all content. |
| `src/lib/content/` | The only place pages read content from. Swap these functions to Supabase queries later. |
| `src/lib/supabase/` | Supabase browser and server clients (inactive until env vars are set). |
| `docs/VERIFY-BEFORE-LAUNCH.md` | Sample prices, approvals, RERA numbers, testimonials and legal text to check before going live. |

## Theme

All colours, fonts and shadows from the design are CSS variables in `src/app/globals.css`, exposed to Tailwind
through `@theme` (for example `bg-surface`, `text-muted`, `border-line`, `bg-brand`, `text-gold`, `font-display`,
`shadow-lift`). Dark mode uses the same names with dark values, so components rarely need `dark:` classes.

## Supabase (later)

1. Copy `.env.example` to `.env.local` and fill in your project URL and publishable key.
2. Create tables that match the types in `src/types/content.ts`.
3. Change the functions in `src/lib/content/index.ts` to query Supabase with `getSupabaseServerClient()`.
4. Replace the demo submit handlers in `src/components/forms/` with Server Actions that insert rows, and remove `DemoNotice`.

`.env.local` and other real env files are ignored by Git.

## Build stages

- [x] 1. Project setup, theme, header, footer and Home page
- [x] 2. Projects list, project detail and plot layout explorer
- [x] 3. Calculators and forms
- [x] 4. All remaining pages

All public pages are built. Sign-in, accounts and the admin area come later, with Supabase.
