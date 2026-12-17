/**
 * STAFF AREA LAYOUT (/admin/...): signed-in admin, sales or viewer only.
 * Signed-out visitors go to /login, customers to /account.
 * Each page checks its own module permission as well: a layout check alone
 * does not protect a page or its server actions.
 */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./design.css";
import "./admin-extra.css";
import { requireStaff } from "@/modules/auth/session";
import { AdminShell } from "@/modules/admin/AdminShell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireStaff("/admin");
  return <AdminShell session={session}>{children}</AdminShell>;
}
