/**
 * CUSTOMER DASHBOARD  (/account, /account?tab=profile ...)
 * Customers only: signed-out visitors go to /login, staff go to /admin.
 * The page is in src/modules/account.
 */
import type { Metadata } from "next";
import { PageShell } from "@/components/ui/PageShell";
import { AccountDashboard } from "@/modules/account/AccountDashboard";
import { readTab } from "@/modules/account/tabs";
import { requireCustomer } from "@/modules/auth/session";

export const metadata: Metadata = { title: "My dashboard", robots: { index: false } };

type Props = { searchParams: Promise<{ tab?: string | string[] }> };

export default async function AccountPage({ searchParams }: Props) {
  const tab = readTab((await searchParams).tab);
  const session = await requireCustomer(tab ? `/account?tab=${tab}` : "/account");
  return (
    <PageShell>
      <AccountDashboard session={session} tab={tab} />
    </PageShell>
  );
}
