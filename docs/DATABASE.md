# Database, sign-in and email

The website uses **PostgreSQL** through **Drizzle ORM**. Sign-in (email code), roles, leads from the website's forms and
the audit log are stored there, and so is everything the website shows: projects and plots (their own tables) and every
other section (one row per section in `site_content`).

| What | Where |
|---|---|
| Tables | `src/db/schema.ts` |
| Migrations (SQL, generated) | `drizzle/` |
| Connection | `src/db/index.ts` (`DATABASE_URL`) |
| Sign-in | `src/modules/auth/` |
| Leads, CRM and Enquiries | `src/modules/leads/` |
| Website content (read) | `src/lib/content/` |
| Admin editing | `src/modules/projects/`, `src/modules/content/` |
| Email sender | `src/lib/email.ts` (SMTP settings) |

## On your computer (development)

You need Docker Desktop running.

```bash
npm run db:up                 # starts PostgreSQL from docker-compose.yml (only reachable from this computer)
npm run db:migrate            # creates or updates the tables
npm run db:seed               # loads the sample projects and plots
npm run make-admin -- you@example.com "Your Name"   # your first Super admin
npm run dev
```

`.env.local` needs `DATABASE_URL` (see `.env.example`). Leave `SMTP_HOST` empty: sign-in codes and new-lead alerts are
then printed in the terminal running `npm run dev`. Sign in at `/login` with the email you made admin and copy the
code from the terminal.

### Changing a table

1. Edit `src/db/schema.ts`.
2. `npm run db:generate` writes a new migration in `drizzle/`. Read it, then commit it with the change.
3. `npm run db:migrate` applies it.

## On the Hostinger VPS (production)

Ubuntu 24.04 is assumed. Run these once on the server.

```bash
sudo apt update && sudo apt install -y postgresql
sudo -u postgres psql -c "create user sgk with password 'A-LONG-RANDOM-PASSWORD';"
sudo -u postgres psql -c "create database sgk owner sgk;"
```

PostgreSQL only listens on the server itself by default. Keep it that way: don't open port 5432 in the firewall.

In the app's `.env.local` on the server:

```bash
NEXT_PUBLIC_SITE_URL=https://shrigurukeshavprojects.com
DATABASE_URL=postgres://sgk:A-LONG-RANDOM-PASSWORD@127.0.0.1:5432/sgk
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=no-reply@shrigurukeshavprojects.com
SMTP_PASS=the-mailbox-password
SMTP_FROM=SGK <no-reply@shrigurukeshavprojects.com>
```

Then, from the app folder, on every deploy:

```bash
npm ci
npm run db:migrate
npm run build
```

and once: `npm run db:seed` (sample projects, to edit or delete in the admin) and
`npm run make-admin -- your@email "Your Name"`.

**Email is required in production.** Without `SMTP_HOST`, sign-in codes can't be sent (nobody can sign in) and
new-lead alerts are skipped. Leads are still saved and shown in the admin.

### Backups

Add a daily dump with cron (`sudo crontab -e`):

```
30 2 * * * sudo -u postgres pg_dump -Fc sgk > /var/backups/sgk-$(date +\%a).dump
```

This keeps one file per weekday. Copy them off the server regularly (for example to Google Drive or another
machine), and turn on Hostinger's VPS snapshots as well. To restore: `pg_restore -d sgk --clean /var/backups/sgk-Mon.dump`.

## How sign-in works

1. A visitor enters their email at `/login`. An existing account gets a 6-digit code by email. A new email is asked for
   name, mobile and consent first; the account (role "Customer") is created only when the code is verified.
2. Codes last 10 minutes, allow 5 tries, and a new one can be sent after 60 seconds. Only a hash is stored.
3. A verified code starts a 30-day session: a random token in an `httpOnly` cookie (`sgk_session`). The database keeps
   only its hash. A second cookie (`sgk_in=1`) only switches the header's "Sign in" button.
4. Every admin page and action reads the role from the database on each request (`src/modules/auth/session.ts`) and
   checks it against the permission table (`src/modules/auth/permissions.ts`).
5. Only a Super admin can change roles (Admin > Users), the last Super admin can't be removed, and every change is in
   the audit log. A member of staff changed to Customer is signed out everywhere.

## How leads work

Every website form (callback, site visit, Channel Partner enquiry, JD / JV, investment, contact, FAQ question) calls
`submitLead` (`src/modules/leads/submit.ts`), which:

- checks the answers again on the server, ignores bots (hidden "website" field) and allows 5 submissions per
  10 minutes from one connection;
- saves the lead with stage "New", given to the Sales person with the fewest open leads;
- emails sales (or the investment address for JD / JV and investment) with the details, a **Reply on WhatsApp** link
  and a link to the lead in the admin.

After saving, every form except the Channel Partner application sends the visitor on to the company WhatsApp with a
filled-in message, and partner applications are emailed to the partner address: see [WHATSAPP.md](WHATSAPP.md).

Staff work leads in **Admin > CRM** (call, Reply on WhatsApp, email, stage, given to, follow-up date, notes) and see partner and
Opportunities enquiries in **Admin > Enquiries** (status, notes, Reply on WhatsApp). The careers application form is still a demo, because resume uploads
need file storage.

## How website content works

- **Projects and plots** are in the `projects` and `plots` tables. `npm run db:seed` loads the samples from
  `src/data` when the tables are empty; `npm run db:seed -- --force` replaces all projects and plots with the samples
  (leads are kept). Hidden projects (Published unticked) are not on the website.
- **Every other section** (contact details, home page, FAQ, jobs, area rates, calculator settings and so on, listed in
  `src/lib/content/keys.ts`) is one row of `site_content`. A section never saved in the admin shows the sample from
  `src/data`; "Restore sample" deletes the row.
- **Saving** checks the content on the server against the sample's shape: same fields, same kind of value, fixed
  choices where there are some, no `javascript:` links. Each save is in the audit log.
- **Caching:** the website keeps what it read for up to 5 minutes. Admin saves clear that at once. Changes made
  straight in the database (seed, SQL, a restored backup) show within 5 minutes, or at once after any admin save.

## Pincode lookup and map locations

`/tools/pincode` shows the figures in **Admin > Area rates**. A pincode that isn't listed is found on the map by
OpenStreetMap's free geocoder (Nominatim, `src/modules/tools/geocode.ts`) and the nearest listed area within 40 km is
shown. "Use my location" works in the visitor's browser: their position is never sent to the server.

The geocoder is only asked for a pincode, at most once a second, and answers are kept for a day. When staff add an area
with latitude and longitude 0, its location is looked up from the pincode on save. If the geocoder is down, typed
pincodes that aren't listed say "We couldn't find pincode … on the map", and everything else keeps working.

There is no free public feed of land market prices in India, so the market range and trend are the figures SGK
enters. Guidance values come from each state's registration department (Kaveri in Karnataka, IGRS in Andhra Pradesh,
TNREGINET in Tamil Nadu); none of them offers a public API, so they are entered by hand too.
