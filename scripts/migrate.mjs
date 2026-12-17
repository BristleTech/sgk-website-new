/**
 * Applies the migrations in drizzle/ to the database in DATABASE_URL.
 *   npm run db:migrate
 * Safe to run again: migrations already applied are skipped.
 * Runs on the server without dev tools, so it uses only drizzle-orm and postgres.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  process.exit(1);
}

const sql = postgres(url, { max: 1 });
try {
  await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
  console.log("Database is up to date.");
} finally {
  await sql.end();
}
