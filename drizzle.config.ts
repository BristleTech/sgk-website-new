// Drizzle Kit: `npm run db:generate` compares src/db/schema.ts with the
// migrations in drizzle/ and writes a new migration file for the difference.
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
