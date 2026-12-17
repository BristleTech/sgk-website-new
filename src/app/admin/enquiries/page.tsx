/** ENQUIRIES (/admin/enquiries?q=&stage=&source=). The page is in src/modules/leads/EnquiriesPage.tsx. */
import { can } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { NoAccess } from "@/modules/admin/notices";
import { EnquiriesPage } from "@/modules/leads/EnquiriesPage";
import { readLeadFilter } from "@/modules/leads/filter";

export const metadata = { title: "Enquiries" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminEnquiries({ searchParams }: Props) {
  const session = await requireStaff("/admin/enquiries");
  if (!can(session.role, "enquiries", "view")) return <NoAccess role={session.role} title="Enquiries" />;
  return <EnquiriesPage session={session} filter={readLeadFilter(await searchParams)} />;
}
