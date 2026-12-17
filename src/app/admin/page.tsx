/**
 * STAFF DASHBOARD (/admin?view=mine|team).
 *   mine  "My work": the signed-in person's leads, follow-ups and visits
 *         (src/modules/leads/SalesDashboard.tsx). The first page for Sales.
 *   team  the whole business: charts, inventory, newest leads, recent changes
 *         (src/modules/admin/Dashboard.tsx). The first page for admins and viewers.
 * Only people who work leads (CRM: edit) get the switch; viewers see "team".
 */
import { can } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { Dashboard } from "@/modules/admin/Dashboard";
import { Seg } from "@/modules/admin/ui";
import { SalesDashboard } from "@/modules/leads/SalesDashboard";

export const metadata = { title: "Dashboard" };

type Props = { searchParams: Promise<{ view?: string | string[] }> };

export default async function AdminHome({ searchParams }: Props) {
  const session = await requireStaff("/admin");
  const worksLeads = can(session.role, "crm", "edit");
  const asked = (await searchParams).view;
  const view = !worksLeads ? "team" : asked === "mine" || asked === "team" ? asked : session.role === "sales" ? "mine" : "team";
  const switcher = worksLeads ? (
    <Seg
      items={[
        { href: "/admin?view=mine", label: "My work", on: view === "mine" },
        { href: "/admin?view=team", label: "Team overview", on: view === "team" },
      ]}
    />
  ) : null;
  return view === "mine" ? <SalesDashboard session={session} switcher={switcher} /> : <Dashboard session={session} switcher={switcher} />;
}
