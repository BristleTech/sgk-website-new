# Setting up Supabase for sign-in and roles

This connects the website to a real Supabase project. You need about 20 minutes.
Do the steps in order. Nothing here uses the Supabase **secret** key: the site
only needs the public **publishable** key.

## 1. Create the project

1. Go to <https://supabase.com/dashboard> and create a new project.
   Pick the region closest to your buyers (for India: **Mumbai, ap-south-1**).
2. Save the database password somewhere safe (a password manager). The website
   doesn't need it; you need it only for step 5.

## 2. Copy the two public values into `.env.local`

1. In the project, open **Project Settings → API Keys**. Copy the
   **Publishable key** (starts with `sb_publishable_`).
2. Open **Project Settings → Data API** (or the project's **Connect** button)
   and copy the **Project URL** (`https://<ref>.supabase.co`).
3. In this folder, open `.env.local` (copy `.env.example` if it doesn't exist)
   and set:

   ```
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

   `.env.local` is ignored by Git. **Never** put the secret key (`sb_secret_...`)
   or the `service_role` key in this file or anywhere in the website.

## 3. Make sign-in emails carry a 6-digit code

Supabase sends a link by default; the design uses a code.

1. **Authentication → Emails → Templates**. For both **Magic link** and
   **Confirm signup**:
   - Subject: `Your SGK sign-in code`
   - Body: paste the contents of `supabase/templates/otp-code.html`
     (it contains `{{ .Token }}`, which becomes the code).
2. **Authentication → Sign In / Providers → Email**:
   - Email provider: **on**.
   - Email OTP expiration: **600** seconds (10 minutes, as in the design).
   - Email OTP length: **6**.
3. **Authentication → Sign In / Providers**: "Allow new users to sign up" must
   be **on** (new people create their account with their first code).

## 4. Set the site address

**Authentication → URL Configuration**:

- Site URL: your live address, e.g. `https://shrigurukeshavprojects.com`
  (use `http://localhost:3000` until the site is live).
- Redirect URLs: add `http://localhost:3000/**` and your live address with `/**`.

## 5. Create the tables (run the migrations)

The SQL is in `supabase/migrations/`, one file per step, run in name order.
Use **one** of these ways.

**A. With the Supabase CLI (recommended)**, from this folder:

```
npx supabase login
npx supabase link --project-ref <ref>      # asks for the database password
npx supabase db push                       # runs every migration not yet run
```

**B. By hand**: open **SQL Editor**, and paste and run each file in
`supabase/migrations/` in order (oldest name first).

You should now see these tables under **Table Editor**: `profiles`,
`user_roles`, `role_permissions` (filled in) and `role_changes`. Each one shows
**RLS enabled**.

## 6. Make your account the first admin

New accounts are always customers, and only an admin can change roles, so the
very first admin is made by hand, once:

1. Start the site (`npm run dev`), open <http://localhost:3000/login> and sign
   in with **your** email: enter your name, mobile and the code from the email.
   You land on **My dashboard** as a customer.
2. In Supabase, open **SQL Editor** and run (with your email):

   ```sql
   update public.user_roles
      set role = 'admin', updated_at = now()
    where user_id = (select id from auth.users where email = 'you@example.com');
   ```

   It should say `UPDATE 1`. (The SQL Editor runs as the database owner, which
   is why it can do this when the website can't.)
3. Reload the site and open <http://localhost:3000/admin>. You see the full
   menu and "Super admin" in the top bar.

## 7. Add staff

1. Ask the person to sign in once at `/login` with their work email.
2. In **Admin → Users → Website users**, find them, choose **Sales** or
   **Viewer** (or **Super admin**), and press **Save**.
3. Their next page load uses the new role. Every change is listed on the admin
   dashboard ("Recent role changes") and in the `role_changes` table.

The site won't let you remove the last Super admin.

## 8. Before going live: email sending

Supabase's built-in email is for testing only: it sends only a few emails an
hour and only to your project's team members. Before launch, set up your own
email provider (for example Amazon SES, Resend, Postmark or Brevo) in
**Authentication → Emails → SMTP Settings**, and use a sender such as
`no-reply@shrigurukeshavprojects.com`. Then raise the email limit in
**Authentication → Rate Limits** if needed.

## Testing on your computer (optional)

With Docker Desktop running, `npx supabase start` starts a private copy of
Supabase on your computer, with the same tables. Codes are not emailed; they
appear in the test inbox at <http://127.0.0.1:54324>. To use it, point
`.env.local` at the URL and publishable key that `npx supabase status` prints.

- `npm run test:db`: database tests: each role tries to read and change roles,
  profiles and permissions (43 checks).
- `npm test`: the permission table matches the design and the database copy.
- `npx supabase stop` stops it.

## Changing permissions later

Edit `src/modules/auth/permissions.ts`, then run `npm run db:permissions`. It
writes a new migration with the database copy of the table; push it with
`npx supabase db push`. `npm test` fails if the two ever differ.
