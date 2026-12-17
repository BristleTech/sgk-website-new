"use client";

/**
 * "Add staff" on Users → Staff and roles (Super admin only).
 * Creates the account with its role straight away, so a salesperson can sign
 * in at /login with their work email (an emailed code, no password).
 */
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ROLE_LABEL, STAFF_ROLES } from "@/modules/auth/permissions";
import { addStaff } from "./actions";
import { Sheet } from "./Sheet";

/** Sales first: the role added most often. */
const ROLE_ORDER = ["sales", "viewer", "admin"] as const satisfies readonly (typeof STAFF_ROLES)[number][];

const ROLE_HELP: Record<(typeof STAFF_ROLES)[number], string> = {
  sales: "Works leads in the CRM, sees projects and prices, can put a plot on hold or mark it sold. Gets new website leads automatically.",
  viewer: "Can look at the dashboard, projects, plots and CRM, but change nothing.",
  admin: "Can change everything, including users and website content.",
};

export function AddStaffButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ fullName: "", email: "", mobile: "", role: "sales" });
  const [err, setErr] = useState("");
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));

  function close() {
    setOpen(false);
    setErr("");
    setDone("");
  }

  function save() {
    setErr("");
    start(async () => {
      const r = await addStaff(f);
      if (!r.ok) return setErr(r.error);
      setDone(r.message);
      setF({ fullName: "", email: "", mobile: "", role: f.role });
      router.refresh();
    });
  }

  return (
    <>
      <button type="button" className="btn sm" onClick={() => setOpen(true)}>
        Add staff
      </button>
      {open && (
        <Sheet title="Add a member of staff" onClose={close} onSubmit={save}>
          {done ? (
            <>
              <p role="status">{done}</p>
              <p className="meta">They sign in at /login with this email. A 6-digit code is emailed to them each time; there is no password.</p>
              <div className="tbar">
                <button type="button" className="btn" onClick={() => setDone("")}>
                  Add another
                </button>
                <button type="button" className="btn ghost" onClick={close}>
                  Done
                </button>
              </div>
            </>
          ) : (
            <>
              <label className="field" htmlFor="asName">
                Name
                <input id="asName" required maxLength={120} value={f.fullName} onChange={set("fullName")} />
              </label>
              <label className="field" htmlFor="asEmail">
                Work email (they sign in with this)
                <input id="asEmail" type="email" required maxLength={254} value={f.email} onChange={set("email")} />
              </label>
              <label className="field" htmlFor="asMobile">
                Mobile (optional)
                <input id="asMobile" inputMode="tel" placeholder="10 digits" value={f.mobile} onChange={set("mobile")} />
              </label>
              <fieldset className="field">
                <legend>Role</legend>
                <div className="role-pick">
                  {ROLE_ORDER.map((r) => (
                    <label key={r} className={`role-opt${f.role === r ? " on" : ""}`}>
                      <input type="radio" name="asRole" value={r} checked={f.role === r} onChange={set("role")} />
                      <span>
                        <b>{ROLE_LABEL[r]}</b>
                        <span className="meta">{ROLE_HELP[r]}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {err && (
                <p className="err" role="alert">
                  {err}
                </p>
              )}
              <button className="btn" type="submit" disabled={pending}>
                {pending ? "Adding…" : `Add as ${ROLE_LABEL[f.role as keyof typeof ROLE_LABEL]}`}
              </button>
              <p className="meta">We email them how to sign in. If they already signed up on the website, their account becomes staff.</p>
            </>
          )}
        </Sheet>
      )}
    </>
  );
}
