/**
 * AUDIT LOG (/admin/audit, Super admin), like the design: every change made
 * in the admin and every lead that arrived from the website, newest first.
 * ?entity=project&id=p1 shows one record's history (the project editor's History button).
 */
import Link from "next/link";
import { AuditTable } from "./AuditTable";
import { listAudit } from "./data";
import { AHead } from "./ui";

export async function AuditPage({ entity, id }: { entity: string; id: string }) {
  const rows = await listAudit({ entity: entity || undefined, entityId: id || undefined, limit: 500 });
  return (
    <>
      <AHead
        title="Audit log"
        sub={
          entity && id ? (
            <p className="meta">
              History of {entity} {id}. <Link href="/admin/audit">Show everything →</Link>
            </p>
          ) : (
            "Every admin save, with who made it and when. The newest 500 are shown."
          )
        }
      />
      <AuditTable rows={rows.map((r) => ({ ...r, at: new Date(r.at).toISOString() }))} csv />
    </>
  );
}
