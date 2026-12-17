/**
 * Makes someone a Super admin (the first admin, or a lost-access fix).
 *   npm run make-admin -- someone@example.com "Full Name"
 * Creates the account if it doesn't exist yet. After that, admins change
 * roles in the admin under Users.
 */
import postgres from "postgres";

const url = process.env.DATABASE_URL;
const email = String(process.argv[2] ?? "").trim().toLowerCase();
const name = String(process.argv[3] ?? "").trim();
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  process.exit(1);
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: npm run make-admin -- someone@example.com "Full Name"');
  process.exit(1);
}

const sql = postgres(url, { max: 1 });
try {
  await sql.begin(async (tx) => {
    const [before] = await tx`select id, role from users where email = ${email}`;
    if (!before) {
      const [u] = await tx`insert into users (email, full_name, role) values (${email}, ${name}, 'admin') returning id`;
      await tx`insert into audit_log (entity, entity_id, summary) values ('user', ${u.id}, ${`Created Super admin ${email} (make-admin script)`})`;
      console.log(`Created ${email} as Super admin. Sign in at /login with this email.`);
      return;
    }
    if (before.role === "admin") {
      console.log(`${email} is already a Super admin.`);
      return;
    }
    await tx`update users set role = 'admin' where id = ${before.id}`;
    await tx`insert into role_changes (user_id, old_role, new_role) values (${before.id}, ${before.role}, 'admin')`;
    await tx`insert into audit_log (entity, entity_id, summary) values ('user', ${before.id}, ${`Role ${before.role} to admin for ${email} (make-admin script)`})`;
    console.log(`${email} is now a Super admin.`);
  });
} finally {
  await sql.end();
}
