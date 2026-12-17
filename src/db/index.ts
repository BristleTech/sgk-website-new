/**
 * DATABASE CONNECTION (server only).
 *
 * getDb() returns null when DATABASE_URL isn't set: the website still runs on
 * the sample data, sign-in says "coming soon" and forms say they are offline.
 * One connection pool is shared by every request (kept on globalThis so the
 * dev server's hot reload doesn't open a new pool each time).
 */
import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

const store = globalThis as unknown as { sgkDb?: Db };

export const isDbConfigured = (): boolean => !!process.env.DATABASE_URL;

export function getDb(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  store.sgkDb ??= drizzle(postgres(url, { max: 10 }), { schema });
  return store.sgkDb;
}

export { schema };
