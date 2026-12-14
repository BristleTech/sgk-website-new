// Supabase settings from the environment. Both values are public (safe in the browser).
// When either is missing, Supabase is treated as "not configured" and the site keeps
// using the sample data in src/data.

export type SupabaseEnv = { url: string; key: string };

export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || url.includes("your-project-ref")) return null;
  return { url, key };
}

export const isSupabaseConfigured = (): boolean => getSupabaseEnv() !== null;
