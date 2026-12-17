/** AUDIT LOG (server only): one line for every change made in the admin. */
import "server-only";
import type { Db } from "@/db";
import { auditLog } from "@/db/schema";

export async function logAudit(db: Pick<Db, "insert">, actorId: string | null, entity: string, entityId: string | number, summary: string): Promise<void> {
  await db.insert(auditLog).values({ actorId, entity, entityId: String(entityId), summary: summary.slice(0, 500) });
}
