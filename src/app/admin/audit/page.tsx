/** AUDIT LOG (/admin/audit?entity=&id=). Super admin only; see src/modules/admin/AuditPage.tsx. */
import { can } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { AuditPage } from "@/modules/admin/AuditPage";
import { NoAccess } from "@/modules/admin/notices";

export const metadata = { title: "Audit log" };

type Props = { searchParams: Promise<{ entity?: string | string[]; id?: string | string[] }> };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 120) : "");

export default async function AdminAudit({ searchParams }: Props) {
  const session = await requireStaff("/admin/audit");
  if (!can(session.role, "audit", "view")) return <NoAccess role={session.role} title="Audit log" />;
  const q = await searchParams;
  return <AuditPage entity={one(q.entity)} id={one(q.id)} />;
}
