"use client";

/**
 * PRICING TABLE (/admin/projects/[id]/plots?view=pricing): rate per sq ft for each plot, with "set for
 * all / for one facing / for corner plots" to change many at once. Prices are
 * rate × sq ft and are recalculated on save.
 */
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { FACINGS } from "@/lib/content/editor-options";
import { inr, num } from "@/lib/format";
import { PLOT_STATUS_LABEL, type Plot } from "@/types/content";
import { setPlotRates } from "./actions";

type Group = "all" | "available" | "corner" | "park" | (typeof FACINGS)[number];

export function PricingTable({ projectId, plots, readOnly }: { projectId: string; plots: Plot[]; readOnly: boolean }) {
  const router = useRouter();
  const start0 = useMemo(() => Object.fromEntries(plots.map((p) => [p.no, p.ratePerSqft])), [plots]);
  const [rates, setRates] = useState<Record<number, number>>(start0);
  const [base, setBase] = useState(start0);
  const [group, setGroup] = useState<Group>("all");
  const [bulk, setBulk] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const changed = plots.filter((p) => rates[p.no] !== base[p.no]);

  const inGroup = (p: Plot) =>
    group === "all" ? true : group === "available" ? p.status === "available" : group === "corner" ? p.corner : group === "park" ? p.park : p.facing === group;

  function applyBulk() {
    const r = Math.round(Number(bulk));
    if (!bulk || !Number.isFinite(r) || r < 0) return setMsg({ ok: false, text: "Enter a rate first." });
    setRates((x) => ({ ...x, ...Object.fromEntries(plots.filter(inGroup).map((p) => [p.no, r])) }));
    setMsg(null);
  }

  function save() {
    start(async () => {
      const r = await setPlotRates(
        projectId,
        changed.map((p) => ({ no: p.no, rate: rates[p.no] ?? 0 })),
      );
      setMsg(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error });
      if (r.ok) {
        setBase(rates);
        router.refresh();
      }
    });
  }

  const total = plots.reduce((s, p) => s + (rates[p.no] ?? 0) * p.sqft, 0);

  return (
    <>
      {!readOnly && (
        <div className="card frow">
          <label className="field" htmlFor="prGroup">
            Set the rate of
            <select id="prGroup" value={group} onChange={(e) => setGroup(e.target.value as Group)}>
              <option value="all">All plots</option>
              <option value="available">Available plots</option>
              <option value="corner">Corner plots</option>
              <option value="park">Park-facing plots</option>
              {FACINGS.map((f) => (
                <option key={f} value={f}>
                  {f}-facing plots
                </option>
              ))}
            </select>
          </label>
          <label className="field" htmlFor="prRate">
            to ₹ per sq ft
            <input id="prRate" type="number" min={0} value={bulk} onChange={(e) => setBulk(e.target.value)} />
          </label>
          <button type="button" className="btn ghost sm" onClick={applyBulk}>
            Apply ({plots.filter(inGroup).length})
          </button>
          <span className="meta">Then check the table and press Save.</span>
        </div>
      )}
      <p className="meta">
        {plots.length} plots · total value {inr(total)}
      </p>
      <div className="tablewrap">
        <table className="num">
          <thead>
            <tr>
              <th>Plot</th>
              <th>Status</th>
              <th>Facing</th>
              <th>Sqft</th>
              <th>Corner / park</th>
              <th>Rate /sqft</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {plots.map((p) => (
              <tr key={p.no} style={rates[p.no] !== base[p.no] ? { background: "var(--gold-soft, #fbf1d6)" } : undefined}>
                <td>{p.no}</td>
                <td>
                  <span className={`dot s-${p.status}`} /> {PLOT_STATUS_LABEL[p.status]}
                </td>
                <td>{p.facing}</td>
                <td>{num(p.sqft)}</td>
                <td className="meta">{[p.corner && "Corner", p.park && "Park"].filter(Boolean).join(", ") || "—"}</td>
                <td>
                  {readOnly ? (
                    inr(rates[p.no] ?? 0)
                  ) : (
                    <input
                      className="mini-in"
                      aria-label={`Plot ${p.no} rate per sq ft`}
                      type="number"
                      min={0}
                      value={rates[p.no] ?? 0}
                      onChange={(e) => setRates((x) => ({ ...x, [p.no]: Number(e.target.value) }))}
                    />
                  )}
                </td>
                <td>{inr((rates[p.no] ?? 0) * p.sqft)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!readOnly && (
        <div className="tbar">
          <button type="button" className="btn" disabled={pending || !changed.length} onClick={save}>
            {pending ? "Saving…" : changed.length ? `Save ${changed.length} rate${changed.length === 1 ? "" : "s"}` : "Save"}
          </button>
          {changed.length > 0 && (
            <button type="button" className="btn ghost sm" disabled={pending} onClick={() => setRates(base)}>
              Undo changes
            </button>
          )}
        </div>
      )}
      {msg && <p className={msg.ok ? "meta" : "err"} role="status">{msg.text}</p>}
      <p className="meta">Price = rate × sqft, worked out on save. {readOnly ? "" : "You can also change one plot's rate in the plot editor."}</p>
    </>
  );
}
