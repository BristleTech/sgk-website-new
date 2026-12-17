/** USERS (/admin/users?tab=customers|staff&q=...). Super admin only; see src/modules/admin/UsersPage.tsx. */
import { can } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { NoAccess } from "@/modules/admin/notices";
import { UsersPage } from "@/modules/admin/UsersPage";

export const metadata = { title: "Users" };

type Props = { searchParams: Promise<{ tab?: string | string[]; q?: string | string[] }> };

export default async function AdminUsers({ searchParams }: Props) {
  const session = await requireStaff("/admin/users");
  if (!can(session.role, "users", "view")) return <NoAccess role={session.role} title="Users" />;
  const sp = await searchParams;
  const tab = sp.tab === "staff" || sp.tab === "partners" ? sp.tab : "customers";
  const q = typeof sp.q === "string" ? sp.q : "";
  return <UsersPage session={session} tab={tab} q={q} />;
}
