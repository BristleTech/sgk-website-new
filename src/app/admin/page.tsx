/** STAFF DASHBOARD (/admin). The page is in src/modules/admin/Dashboard.tsx. */
import { requireStaff } from "@/modules/auth/session";
import { Dashboard } from "@/modules/admin/Dashboard";

export const metadata = { title: "Dashboard" };

export default async function AdminHome() {
  const session = await requireStaff("/admin");
  return <Dashboard session={session} />;
}
