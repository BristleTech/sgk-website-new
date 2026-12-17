/**
 * USERS (/admin/users?tab=customers|partners|staff), like the design:
 * Website users, Partners (Channel Partner applications) and Staff and roles.
 * Admin only. People who sign up on the website join as Customer. Staff are
 * added with "Add staff" (or by changing a customer's role) and sign in at
 * /login with their work email.
 */
import Link from "next/link";
import { can, ROLE_LABEL } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { leadRef } from "@/modules/leads/constants";
import { listLeads } from "@/modules/leads/data";
import { listUsers } from "./data";
import { AddStaffButton } from "./AddStaffButton";
import { RoleSelect } from "./RoleSelect";
import { AHead, ago, fmtDay, StagePill, TableWrap } from "./ui";

export type UsersTab = "customers" | "partners" | "staff";

const TABS: [UsersTab, string][] = [
  ["customers", "Website users"],
  ["partners", "Partners"],
  ["staff", "Staff and roles"],
];

const SUB: Record<UsersTab, string> = {
  customers: "Everyone who has signed up on the website. To make someone staff, change their role here.",
  partners: "Channel Partner applications from the website. Work them in Enquiries or the CRM.",
  staff: "Add salespeople and other staff here. They sign in at /login with their work email (a code is emailed, no password) and land on their own dashboard.",
};

export async function UsersPage({ session, tab, q }: { session: Session; tab: UsersTab; q: string }) {
  const editable = can(session.role, "users", "edit");
  return (
    <>
      <AHead title="Users" sub={SUB[tab]} extra={editable ? <AddStaffButton /> : null} />
      <nav className="tabs" aria-label="Users">
        {TABS.map(([k, label]) => (
          <Link key={k} href={`/admin/users?tab=${k}`} className={tab === k ? "on" : undefined} aria-current={tab === k ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <form role="search" className="frow" action="/admin/users">
        <input type="hidden" name="tab" value={tab} />
        <label className="field" htmlFor="uq">
          Search
          <input id="uq" name="q" defaultValue={q} placeholder="Name, email or mobile" />
        </label>
        <button type="submit" className="btn ghost sm">
          Search
        </button>
      </form>
      {tab === "partners" ? await Partners(session, q) : await People(session, tab, q, editable)}
    </>
  );
}

async function People(session: Session, tab: UsersTab, q: string, editable: boolean) {
  const users = await listUsers({ staff: tab === "staff", q });
  const staff = tab === "staff";
  const head = staff ? ["Name", "Email", "Mobile", "Last sign-in", "Open leads", "Role"] : ["Name", "Email", "Mobile", "Joined", "Role"];
  return (
    <>
      <TableWrap head={head}>
        {users.map((u) => (
          <tr key={u.id}>
            <td>
              {u.fullName || "—"}
              {u.id === session.userId && <span className="meta"> (you)</span>}
            </td>
            <td style={{ overflowWrap: "anywhere" }}>{u.email}</td>
            <td className="num">{u.mobile ?? "—"}</td>
            {staff ? (
              <>
                <td className="meta">{u.lastSignIn ? ago(u.lastSignIn) : "Not yet"}</td>
                <td className="num">{u.role === "viewer" && !u.openLeads ? "—" : u.openLeads}</td>
              </>
            ) : (
              <td className="meta">{fmtDay(u.createdAt)}</td>
            )}
            <td>{editable ? <RoleSelect userId={u.id} name={u.fullName || u.email} role={u.role} isMe={u.id === session.userId} /> : ROLE_LABEL[u.role]}</td>
          </tr>
        ))}
        {users.length === 0 && (
          <tr>
            <td colSpan={head.length} className="meta">
              {q ? "No users match that search." : tab === "staff" ? "No staff yet." : "No one has signed up yet."}
            </td>
          </tr>
        )}
      </TableWrap>
      {users.length === 200 && <p className="meta">Showing the newest 200. Search to find others.</p>}
    </>
  );
}

async function Partners(session: Session, q: string) {
  const rows = await listLeads(session, { source: "partner", q }, "enquiries");
  return (
    <TableWrap head={["Applied", "Name", "Contact", "Location", "RERA", "Status"]}>
      {rows.map((l) => (
        <tr key={l.id}>
          <td className="meta">
            {fmtDay(l.createdAt)}
            <br />
            <Link className="mono" href={`/admin/crm/${l.id}`}>
              {leadRef(l.id)}
            </Link>
          </td>
          <td>
            <b>{l.name}</b>
          </td>
          <td>
            <span className="num">{l.mobile}</span>
            {l.email && (
              <>
                <br />
                <span className="meta">{l.email}</span>
              </>
            )}
          </td>
          <td>{l.details.location ?? "—"}</td>
          <td className="mono">{l.details.rera ?? "—"}</td>
          <td>
            <StagePill stage={l.stage} />
          </td>
        </tr>
      ))}
      {rows.length === 0 && (
        <tr>
          <td colSpan={6} className="meta">
            {q ? "No partners match that search." : "No partner applications yet. They come from the Channel Partner page."}
          </td>
        </tr>
      )}
    </TableWrap>
  );
}
