"use client";

/** "New lead" on the CRM (CRM: edit): a phone call or walk-in, typed in by staff. */
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Sheet } from "@/modules/admin/Sheet";
import { addLeadByStaff } from "./actions";
import { LEAD_SOURCES } from "./constants";

export function NewLeadButton({ projects }: { projects: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", mobile: "", email: "", source: "staff", projectSlug: "", note: "" });
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));

  function save() {
    setErr("");
    start(async () => {
      const r = await addLeadByStaff(f);
      if (!r.ok) return setErr(r.error);
      setOpen(false);
      router.push(`/admin/crm/${r.id}`);
    });
  }

  return (
    <>
      <button type="button" className="btn sm" onClick={() => setOpen(true)}>
        New lead
      </button>
      {open && (
        <Sheet title="New lead" onClose={() => setOpen(false)} onSubmit={save}>
          <label className="field" htmlFor="nlName">
            Name
            <input id="nlName" required maxLength={120} value={f.name} onChange={set("name")} />
          </label>
          <label className="field" htmlFor="nlMobile">
            Mobile
            <input id="nlMobile" required inputMode="tel" placeholder="10 digits" value={f.mobile} onChange={set("mobile")} />
          </label>
          <label className="field" htmlFor="nlEmail">
            Email (optional)
            <input id="nlEmail" type="email" value={f.email} onChange={set("email")} />
          </label>
          <label className="field" htmlFor="nlSource">
            Source
            <select id="nlSource" value={f.source} onChange={set("source")}>
              {Object.entries(LEAD_SOURCES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="field" htmlFor="nlProject">
            Project
            <select id="nlProject" value={f.projectSlug} onChange={set("projectSlug")}>
              <option value="">No project yet</option>
              {projects.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field" htmlFor="nlNote">
            Note (optional)
            <textarea id="nlNote" rows={3} value={f.note} onChange={set("note")} />
          </label>
          {err && (
            <p className="err" role="alert">
              {err}
            </p>
          )}
          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Saving…" : "Add lead"}
          </button>
          <p className="meta">The lead is given to you. Change that on the lead page.</p>
        </Sheet>
      )}
    </>
  );
}
