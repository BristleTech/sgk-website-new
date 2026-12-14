/**
 * USERS (/admin/users): the design's "Website users" and "Staff and roles" tabs.
 * Admin only (users: edit). New people always join as Customer; to make
 * someone staff, find them under Website users and change their role.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";
import { can, ROLE_LABEL } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { listUsers } from "./data";
import { AdminHeading } from "./notices";
import { RoleSelect } from "./RoleSelect";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export async function UsersPage({ session, tab, q }: { session: Session; tab: "customers" | "staff"; q: string }) {
  const users = await listUsers({ staff: tab === "staff", q });
  const editable = can(session.role, "users", "edit");
  const tabs = [
    ["customers", "Website users"],
    ["staff", "Staff and roles"],
  ] as const;

  return (
    <>
      <AdminHeading
        title="Users"
        intro={
          tab === "staff"
            ? "Staff sign in with the same email code. Their role decides the modules they see."
            : "Everyone who has signed up on the website. To make someone staff, change their role here."
        }
      />
      <nav aria-label="Users" className="flex gap-1.5 overflow-x-auto">
        {tabs.map(([k, label]) => (
          <Link
            key={k}
            href={`/admin/users?tab=${k}`}
            aria-current={tab === k ? "page" : undefined}
            className={cn(
              "rounded-full border-[1.5px] px-3.5 py-2 text-[13px] leading-none font-semibold whitespace-nowrap no-underline",
              tab === k ? "border-accent bg-accent text-accent-ink" : "border-line text-fg",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      <form role="search" className="flex flex-wrap gap-2" action="/admin/users">
        <input type="hidden" name="tab" value={tab} />
        <label htmlFor="uq" className="sr-only">
          Search users
        </label>
        <input
          id="uq"
          name="q"
          defaultValue={q}
          placeholder="Name, email or mobile"
          className="w-full max-w-[320px] rounded-[10px] border border-line bg-bg px-3 py-2 text-[14px]"
        />
        <button type="submit" className="rounded-[10px] border border-line px-3 py-2 text-[14px] font-semibold">
          Search
        </button>
      </form>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[640px] border-collapse text-[13.5px]">
          <thead>
            <tr className="[&_th]:border-b [&_th]:border-line [&_th]:bg-bg [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-[11.5px] [&_th]:font-semibold [&_th]:tracking-[.05em] [&_th]:text-muted [&_th]:uppercase">
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Joined</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody className="[&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-top">
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.fullName || "—"}
                  {u.id === session.userId && <span className="ml-1 text-muted">(you)</span>}
                </td>
                <td className="[overflow-wrap:anywhere]">{u.email}</td>
                <td className="tabular-nums">{u.mobile ?? "—"}</td>
                <td className="text-muted">{fmtDate(u.createdAt)}</td>
                <td>{editable ? <RoleSelect userId={u.id} name={u.fullName || u.email} role={u.role} isMe={u.id === session.userId} /> : ROLE_LABEL[u.role]}</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="text-muted">
                  {q ? "No users match that search." : tab === "staff" ? "No staff yet." : "No one has signed up yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {users.length === 200 && <p className="text-[13px] text-muted">Showing the newest 200. Search to find others.</p>}
    </>
  );
}
