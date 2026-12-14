/**
 * STAFF AREA DATA (server only). Every function checks the caller's permission
 * first, and the queries run with the caller's own session, so Row Level
 * Security applies as well: an admin sees every profile, anyone else only
 * their own.
 */
import "server-only";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isRole, STAFF_ROLES, type Role } from "@/modules/auth/permissions";
import { authorize } from "@/modules/auth/session";

export type UserRow = { id: string; email: string; fullName: string; mobile: string | null; createdAt: string; role: Role };
export type RoleChangeRow = { id: number; at: string; user: string; by: string; from: Role; to: Role };

type Embedded<T> = T | T[] | null;
const one = <T,>(v: Embedded<T>): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

/** Strips characters that would change a PostgREST filter, so a search can't widen the query. */
const cleanSearch = (q: string) => q.replace(/[,()*%\\:"']/g, " ").trim().slice(0, 60);

export async function listUsers({ staff, q }: { staff: boolean; q: string }): Promise<UserRow[]> {
  const auth = await authorize("users", "view");
  if (!auth.ok) return [];
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("profiles")
    // user_roles has two links to profiles (user_id, updated_by): name the one to join on.
    .select("id, email, full_name, mobile, created_at, user_roles!user_roles_user_id_fkey!inner(role)")
    .order("created_at", { ascending: false })
    .limit(200);
  query = staff ? query.in("user_roles.role", [...STAFF_ROLES]) : query.eq("user_roles.role", "user");
  const term = cleanSearch(q);
  if (term) query = query.or(`full_name.ilike.*${term}*,email.ilike.*${term}*,mobile.ilike.*${term}*`);

  const { data, error } = await query;
  if (error) console.error("listUsers:", error.message);
  if (error || !data) return [];
  return data.flatMap((r) => {
    const role: unknown = one(r.user_roles as Embedded<{ role: string }>)?.role;
    return isRole(role) ? [{ id: r.id, email: r.email, fullName: r.full_name, mobile: r.mobile, createdAt: r.created_at, role }] : [];
  });
}

export async function roleCounts(): Promise<Record<Role, number> | null> {
  const auth = await authorize("users", "view");
  if (!auth.ok) return null;
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;
  const counts: Record<Role, number> = { admin: 0, sales: 0, viewer: 0, user: 0 };
  const results = await Promise.all(
    (Object.keys(counts) as Role[]).map((role) => supabase.from("user_roles").select("user_id", { count: "exact", head: true }).eq("role", role)),
  );
  (Object.keys(counts) as Role[]).forEach((role, i) => (counts[role] = results[i]?.count ?? 0));
  return counts;
}

export async function recentRoleChanges(limit = 8): Promise<RoleChangeRow[]> {
  const auth = await authorize("users", "view");
  if (!auth.ok) return [];
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("role_changes")
    .select("id, changed_at, old_role, new_role, who:profiles!role_changes_user_id_fkey(full_name, email), by:profiles!role_changes_changed_by_fkey(full_name, email)")
    .order("changed_at", { ascending: false })
    .limit(limit);
  if (error) console.error("recentRoleChanges:", error.message);
  if (error || !data) return [];
  type P = { full_name: string; email: string };
  const name = (p: P | null) => (p ? p.full_name || p.email : "Unknown");
  return data.flatMap((r) =>
    isRole(r.old_role) && isRole(r.new_role)
      ? [{ id: r.id, at: r.changed_at, user: name(one(r.who as Embedded<P>)), by: name(one(r.by as Embedded<P>)), from: r.old_role, to: r.new_role }]
      : [],
  );
}
