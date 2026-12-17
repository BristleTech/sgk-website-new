/** ONE LEAD (/admin/crm/123). The page is in src/modules/leads/LeadPage.tsx. */
import { notFound } from "next/navigation";
import { can } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { NoAccess } from "@/modules/admin/notices";
import { leadRef } from "@/modules/leads/constants";
import { LeadPage } from "@/modules/leads/LeadPage";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const id = Number((await params).id);
  return { title: Number.isInteger(id) && id > 0 ? `Lead ${leadRef(id)}` : "Lead" };
}

export default async function AdminLead({ params }: Props) {
  const raw = (await params).id;
  const id = Number(raw);
  if (!/^\d{1,9}$/.test(raw) || id < 1) notFound();
  const session = await requireStaff(`/admin/crm/${id}`);
  if (!can(session.role, "crm", "view")) return <NoAccess role={session.role} title="CRM" />;
  return <LeadPage session={session} id={id} />;
}
