/** CRM (/admin/crm?tab=leads|visits|holds; leads tab filters: when=today, quick=due|waiting|..., stage=New, who=me|none). The page is in src/modules/leads/CrmPage.tsx. */
import { can } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { NoAccess } from "@/modules/admin/notices";
import { CrmPage, type CrmTab } from "@/modules/leads/CrmPage";

export const metadata = { title: "CRM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminCrm({ searchParams }: Props) {
  const session = await requireStaff("/admin/crm");
  if (!can(session.role, "crm", "view")) return <NoAccess role={session.role} title="CRM" />;
  const sp = await searchParams;
  const query = Object.fromEntries(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v.slice(0, 40)]] : [])));
  const tab: CrmTab = query.tab === "visits" || query.tab === "holds" ? query.tab : "leads";
  return <CrmPage session={session} tab={tab} query={query} />;
}
