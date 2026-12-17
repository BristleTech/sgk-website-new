/**
 * STAFF AREA DATA (server only): users, roles and the audit log.
 * Every function checks the caller's permission first.
 */
import "server-only";
import { and, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLog, users } from "@/db/schema";
import { OPEN_STAGES } from "@/modules/leads/constants";
import { STAFF_ROLES, type Role } from "@/modules/auth/permissions";
import { authorize } from "@/modules/auth/session";

export type UserRow = {
  id: string;
  email: string;
  fullName: string;
  mobile: string | null;
  createdAt: string;
  role: Role;
  /** When they last signed in (ISO), or null if they never have. */
  lastSignIn: string | null;
  /** Open leads given to them (staff only; 0 for customers). */
  openLeads: number;
};
export type AuditRow = { id: number; at: Date; by: string; entity: string; entityId: string; summary: string };

/** Strips characters with a meaning in LIKE patterns, so a search can't widen the query. */
const cleanSearch = (q: string) => q.replace(/[%_\\]/g, " ").trim().slice(0, 60);

/** Newest 200 people: staff roles, or customers only, with an optional search on name, email or mobile. */
export async function listUsers({ staff, q }: { staff: boolean; q: string }): Promise<UserRow[]> {
  const auth = await authorize("users", "view");
  const db = getDb();
  if (!auth.ok || !db) return [];
  const where: SQL[] = [staff ? inArray(users.role, [...STAFF_ROLES]) : eq(users.role, "user")];
  const term = cleanSearch(q);
  if (term) where.push(or(ilike(users.fullName, `%${term}%`), ilike(users.email, `%${term}%`), ilike(users.mobile, `%${term}%`))!);
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      mobile: users.mobile,
      createdAt: users.createdAt,
      role: users.role,
      lastSignInAt: users.lastSignInAt,
      openLeads: staff
        ? // Written with table names: inside a one-table select, drizzle leaves columns unqualified.
          sql<number>`(select count(*)::int from leads l where l.assigned_to = users.id and l.stage in ${OPEN_STAGES})`
        : sql<number>`0`,
    })
    .from(users)
    .where(and(...where))
    .orderBy(desc(users.createdAt))
    .limit(200);
  return rows.map(({ lastSignInAt, ...r }) => ({ ...r, createdAt: r.createdAt.toISOString(), lastSignIn: lastSignInAt?.toISOString() ?? null }));
}

/** The audit log, newest first (Super admin only). */
export async function listAudit({ entity, entityId, limit = 200 }: { entity?: string; entityId?: string; limit?: number }): Promise<AuditRow[]> {
  const auth = await authorize("audit", "view");
  const db = getDb();
  if (!auth.ok || !db) return [];
  return db
    .select({ id: auditLog.id, at: auditLog.at, by: sql<string>`coalesce(nullif(${users.fullName}, ''), ${users.email}, 'Website')`, entity: auditLog.entity, entityId: auditLog.entityId, summary: auditLog.summary })
    .from(auditLog)
    .leftJoin(users, eq(users.id, auditLog.actorId))
    .where(entity && entityId ? and(eq(auditLog.entity, entity), eq(auditLog.entityId, entityId)) : entity ? eq(auditLog.entity, entity) : undefined)
    .orderBy(desc(auditLog.at))
    .limit(limit);
}
