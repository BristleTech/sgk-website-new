// Supabase client for Server Components, Route Handlers and Server Actions.
// Create a new one per request. Returns null until the Supabase env vars are set.
//
// Example, once the "projects" table exists (in src/lib/content/index.ts):
//   const supabase = await getSupabaseServerClient();
//   if (supabase) {
//     const { data } = await supabase.from("projects").select("*").order("sort_order");
//   }
import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

export async function getSupabaseServerClient(): Promise<SupabaseClient | null> {
  const env = getSupabaseEnv();
  if (!env) return null;

  const cookieStore = await cookies();
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) cookieStore.set(name, value, options);
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Session refresh belongs in proxy.ts once sign-in is added.
        }
      },
    },
  });
}
