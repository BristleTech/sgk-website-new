"use client";

/**
 * PLOT EDITOR (/admin/projects/[id]/plots), made simple:
 *   1. Click a plot on the layout (or tick "Select several" to pick many).
 *   2. Press a status button: it saves at once.
 *   3. For size, price or other details, change them and press "Save changes".
 * The coloured buttons above the layout show how many plots have each status;
 * pressing one highlights those plots. Hover a plot for its size and price.
 *
 * Who can do what:
 *   Plots: edit       everything, add and delete plots, any status
 *   Plots: status     status only, following the status moves (src/lib/plot-status.ts)
 *   Pricing: edit     the rate per sq ft (price = rate × sq ft)
 */
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { FACINGS, ROAD_WIDTHS } from "@/lib/content/editor-options";
import { inr } from "@/lib/format";
import { plotPolygon, toPoints, type Point } from "@/lib/layout-geometry";
import { canMoveStatus } from "@/lib/plot-status";
import { downloadCsv } from "@/modules/admin/csv";
import { useToast } from "@/modules/admin/Toast";
import type { Level } from "@/modules/auth/permissions";
import { PLOT_STATUS_LABEL, type Plot, type PlotStatus } from "@/types/content";
import { addPlot, bulkEditPlots, deletePlot, savePlot, setPlotRates, setPlotStatus } from "./actions";

const S = 20;
/** Just the plots, roads and park (the long entrance road is cut short). */
const VIEW = { x: -380, y: -165, w: 780, h: 335 };
const STATUSES = Object.keys(PLOT_STATUS_LABEL) as PlotStatus[];
const STATUS_HELP: Record<PlotStatus, string> = {
  available: "Free to sell",
  hold: "Kept for a buyer for now",
  sold: "Registered",
};
const ROADS: [number, number, number, number][] = [
  [32, 1.8, -2, 0],
  [32, 1.2, -2, -7],
  [32, 1.2, -2, 7],
  [1.2, 15.2, -17.5, 0],
  [1.2, 15.2, 13.5, 0],
  [1.8, 10, -2, 12],
];

const centre = (pts: Point[]): Point => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
const plotTip = (p: Plot) =>
  `Plot ${p.no} · ${PLOT_STATUS_LABEL[p.status]}\n${p.width} × ${p.depth} ft = ${p.sqft.toLocaleString("en-IN")} sq ft · ${p.facing} facing\n${inr(p.price)} (₹${p.ratePerSqft.toLocaleString("en-IN")} per sq ft)`;

type Props = {
  projectId: string;
  projectName: string;
  layoutHref: string;
  live: boolean;
  plots: Plot[];
  level: Level;
  pricingEdit: boolean;
  initialStatus: string;
  initialSel: number[];
};

type Result = { ok: boolean; message?: string; error?: string };

export function PlotEditor({ projectId, projectName, layoutHref, live, plots, level, pricingEdit, initialStatus, initialSel }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [sel, setSel] = useState<number[]>(initialSel.filter((n) => plots.some((p) => p.no === n)));
  const [show, setShow] = useState(STATUSES.includes(initialStatus as PlotStatus) ? initialStatus : "");
  const [many, setMany] = useState(false);
  const [box, setBox] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const fullEdit = level === "edit";
  const canStatus = level !== "view";

  const count = (k: PlotStatus) => plots.filter((p) => p.status === k).length;
  const polys = plots.map((p, i) => ({ p, pts: plotPolygon(i) }));
  const selected = plots.filter((p) => sel.includes(p.no));

  function pick(no: number, add: boolean) {
    if (add || many) setSel((s) => (s.includes(no) ? s.filter((n) => n !== no) : [...s, no]));
    else setSel((s) => (s.length === 1 && s[0] === no ? [] : [no]));
    /* On a phone the panel sits under the layout: bring it into view. */
    if (!add && !many && window.matchMedia("(max-width: 1179px)").matches) {
      requestAnimationFrame(() => sideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  /* Drag a box on empty ground to select many. */
  function svgPoint(e: React.PointerEvent): Point {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return [0, 0];
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [pt.x, pt.y];
  }
  function onDown(e: React.PointerEvent) {
    const [x, y] = svgPoint(e);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    setBox({ x0: x, y0: y, x1: x, y1: y });
  }
  function onMove(e: React.PointerEvent) {
    if (!box) return;
    const [x, y] = svgPoint(e);
    setBox({ ...box, x1: x, y1: y });
  }
  function onUp(e: React.PointerEvent) {
    if (!box) return;
    const [x0, x1] = [Math.min(box.x0, box.x1), Math.max(box.x0, box.x1)];
    const [y0, y1] = [Math.min(box.y0, box.y1), Math.max(box.y0, box.y1)];
    setBox(null);
    if (x1 - x0 < 4 && y1 - y0 < 4) {
      if (!e.shiftKey && !many) setSel([]);
      return;
    }
    const hit = polys
      .filter(({ pts }) => {
        const [cx, cy] = centre(pts);
        return cx * S >= x0 && cx * S <= x1 && cy * S >= y0 && cy * S <= y1;
      })
      .map(({ p }) => p.no);
    setSel((s) => (e.shiftKey || many ? [...new Set([...s, ...hit])] : hit));
  }

  function run(task: () => Promise<Result>, after?: () => void) {
    start(async () => {
      const r = await task();
      toast.show(r.ok ? (r.message ?? "Saved.") : (r.error ?? "Something went wrong."));
      if (r.ok) {
        after?.();
        router.refresh();
      }
    });
  }

  function newPlot() {
    const last = plots[plots.length - 1];
    const next = plots.reduce((m, p) => Math.max(m, p.no), 0) + 1;
    const raw = window.prompt("Number of the new plot:", String(next));
    if (!raw) return;
    const no = Number(raw);
    run(
      () =>
        addPlot(projectId, no, {
          facing: last?.facing ?? "East",
          width: last?.width ?? 30,
          depth: last?.depth ?? 40,
          roadWidth: last?.roadWidth ?? 30,
          corner: false,
          park: false,
          status: "available",
          ratePerSqft: last?.ratePerSqft ?? 0,
        }),
      () => setSel([no]),
    );
  }

  function csv() {
    downloadCsv(`plots-${projectId}`, [
      ["Plot", "Status", "Facing", "Width (ft)", "Depth (ft)", "Sq ft", "Road (ft)", "Corner", "Park-facing", "Rate per sq ft", "Price"],
      ...plots.map((p) => [p.no, PLOT_STATUS_LABEL[p.status], p.facing, p.width, p.depth, p.sqft, p.roadWidth, p.corner ? "Yes" : "No", p.park ? "Yes" : "No", p.ratePerSqft, p.price]),
    ]);
  }

  /** One click on a status button: saves straight away. */
  function setStatus(targets: Plot[], to: PlotStatus) {
    const change = targets.filter((p) => p.status !== to);
    if (!change.length) return;
    if (change.length === 1) run(() => setPlotStatus(projectId, change[0]!.no, to));
    else run(() => bulkEditPlots(projectId, change.map((p) => p.no), { status: to }));
  }

  return (
    <>
      <p className="meta pe-steps">
        <b>1.</b> Click a plot. <b>2.</b> Press a status to change it (it saves at once). <b>3.</b> For size, facing or price, edit the fields and press
        Save changes.
      </p>
      <div className="ped">
        <div className="card pcanvas">
          <div className="pe-top">
            <div className="chips" role="group" aria-label="Highlight plots by status">
              <button type="button" className={`chip${show === "" ? " on" : ""}`} onClick={() => setShow("")} aria-pressed={show === ""}>
                All <b className="num">{plots.length}</b>
              </button>
              {STATUSES.map((k) => (
                <button key={k} type="button" className={`chip${show === k ? " on" : ""}`} onClick={() => setShow(show === k ? "" : k)} aria-pressed={show === k}>
                  <span className={`dot s-${k}`} /> {PLOT_STATUS_LABEL[k]} <b className="num">{count(k)}</b>
                </button>
              ))}
            </div>
            <div className="tbar">
              <label className="chk">
                <input
                  type="checkbox"
                  checked={many}
                  onChange={(e) => {
                    setMany(e.target.checked);
                    if (!e.target.checked) setSel((s) => s.slice(0, 1));
                  }}
                />{" "}
                Select several
              </label>
              {many && (
                <button type="button" className="btn ghost sm" onClick={() => setSel(plots.filter((p) => !show || p.status === show).map((p) => p.no))}>
                  {show ? `Select all ${PLOT_STATUS_LABEL[show as PlotStatus].toLowerCase()}` : "Select all"}
                </button>
              )}
            </div>
          </div>

          <svg
            ref={svgRef}
            viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
            role="group"
            aria-label={`${projectName} layout. Click a plot to edit it.`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
          >
            <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="var(--lx-ground)" />
            {ROADS.map(([w, d, x, z], i) => (
              <rect key={i} x={(x - w / 2) * S} y={(z - d / 2) * S} width={w * S} height={d * S} fill="var(--lx-road)" />
            ))}
            <rect x={14.5 * S} y={-6.5 * S} width={5 * S} height={13 * S} rx="8" fill="var(--lx-park)" />
            <text x={17 * S} y={5} textAnchor="middle" className="pe-lbl">
              Park
            </text>
            {/* Selected plots are drawn last, so their ring sits on top of the neighbours. */}
            {[...polys.filter(({ p }) => !sel.includes(p.no)), ...polys.filter(({ p }) => sel.includes(p.no))].map(({ p, pts }) => {
              const [cx, cy] = centre(pts);
              const on = sel.includes(p.no);
              const dim = show && p.status !== show;
              return (
                <g
                  key={p.no}
                  className={`ap${on ? " sel" : ""}${dim ? " dim" : ""}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    pick(p.no, e.shiftKey);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Plot ${p.no}, ${PLOT_STATUS_LABEL[p.status]}`}
                  aria-pressed={on}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pick(p.no, e.shiftKey);
                    }
                  }}
                >
                  <title>{plotTip(p)}</title>
                  <polygon points={toPoints(pts, S)} className="ap-halo" />
                  <polygon points={toPoints(pts, S)} className={`ap-fill s-fill-${p.status}`} />
                  <text x={cx * S} y={cy * S + 5} textAnchor="middle" className={`lp-n${p.status === "hold" ? " dark" : ""}`}>
                    {p.no}
                  </text>
                </g>
              );
            })}
            {box && (
              <rect className="selbox" x={Math.min(box.x0, box.x1)} y={Math.min(box.y0, box.y1)} width={Math.abs(box.x1 - box.x0)} height={Math.abs(box.y1 - box.y0)} />
            )}
          </svg>

          <div className="pe-foot">
            <span className="meta">
              Hover a plot for its size and price. {many ? "Click plots to add or remove them, or drag a box around them." : "Tick “Select several” to change many plots at once."}
              {plots.length > 40 ? " The drawing shows the first 40 plots; the price list and CSV have every plot." : ""}
            </span>
            <span className="tbar">
              {fullEdit && (
                <button type="button" className="btn ghost sm" disabled={pending} onClick={newPlot}>
                  + Add plot
                </button>
              )}
              <button type="button" className="btn ghost sm" onClick={csv}>
                Download CSV
              </button>
              {live && (
                <a className="btn ghost sm" href={layoutHref} target="_blank" rel="noopener noreferrer">
                  See it on the website ↗
                </a>
              )}
            </span>
          </div>
        </div>

        <aside className="ped-side" ref={sideRef}>
          {selected.length === 0 && (
            <div className="card" style={{ display: "grid", gap: 10 }}>
              <h3>Pick a plot</h3>
              <p className="meta">Click any plot on the layout to see and change its status, size and price.</p>
              <div className="pe-legend">
                {STATUSES.map((k) => (
                  <span key={k}>
                    <span className={`dot s-${k}`} /> <b>{PLOT_STATUS_LABEL[k]}</b> <span className="meta">{STATUS_HELP[k]}</span>
                  </span>
                ))}
              </div>
              {!live && <p className="meta">This project is a draft, so the website doesn&apos;t show it yet.</p>}
            </div>
          )}

          {selected.length === 1 && (
            <PlotPanel
              key={`${selected[0]!.no}:${selected[0]!.status}:${selected[0]!.ratePerSqft}:${selected[0]!.width}:${selected[0]!.depth}:${selected[0]!.facing}:${selected[0]!.roadWidth}:${selected[0]!.corner}:${selected[0]!.park}`}
              plot={selected[0]!}
              level={level}
              pricingEdit={pricingEdit}
              pending={pending}
              onClose={() => setSel([])}
              onStatus={(to) => setStatus(selected, to)}
              onSave={(next) =>
                run(async () => {
                  const p = selected[0]!;
                  if (fullEdit) {
                    const r = await savePlot(projectId, p.no, { ...next, status: p.status });
                    if (!r.ok) return r;
                  }
                  if (pricingEdit && next.ratePerSqft !== p.ratePerSqft) {
                    const r = await setPlotRates(projectId, [{ no: p.no, rate: next.ratePerSqft }]);
                    if (!r.ok) return r;
                  }
                  return { ok: true, message: `Plot ${p.no} saved.` };
                })
              }
              onDelete={() => {
                const no = selected[0]!.no;
                if (window.confirm(`Delete plot ${no}? This can't be undone. Leads that mention it keep the number.`)) run(() => deletePlot(projectId, no), () => setSel([]));
              }}
            />
          )}

          {selected.length > 1 && (
            <ManyPanel
              key={sel.join(",")}
              plots={selected}
              level={level}
              pricingEdit={pricingEdit}
              pending={pending}
              onClear={() => setSel([])}
              onStatus={(to) => setStatus(selected, to)}
              onApply={(change) => run(() => bulkEditPlots(projectId, sel, change))}
            />
          )}
          {!canStatus && selected.length > 0 && <p className="ronote">View only for your role.</p>}
        </aside>
      </div>
      {toast.node}
    </>
  );
}

/* ---------- Status buttons (one click saves) ---------- */

function StatusButtons({ current, from, level, pending, onPick }: { current: PlotStatus | null; from: PlotStatus[]; level: Level; pending: boolean; onPick: (s: PlotStatus) => void }) {
  return (
    <div className="pe-status" role="group" aria-label="Status">
      {STATUSES.map((k) => {
        const allowed = level === "edit" || (level === "status" && from.every((f) => f === k || canMoveStatus(f, k)));
        return (
          <button
            key={k}
            type="button"
            className={`pe-st${current === k ? " on" : ""}`}
            style={{ "--st": `var(--st-${k})` } as React.CSSProperties}
            aria-pressed={current === k}
            disabled={pending || !allowed || current === k}
            title={allowed ? STATUS_HELP[k] : `Your role can't move ${from.length > 1 ? "these plots" : "this plot"} to ${PLOT_STATUS_LABEL[k]}`}
            onClick={() => onPick(k)}
          >
            <span className={`dot s-${k}`} />
            {PLOT_STATUS_LABEL[k]}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- One plot ---------- */

type Fields = { facing: string; width: number; depth: number; roadWidth: number; corner: boolean; park: boolean; ratePerSqft: number };

function PlotPanel({
  plot,
  level,
  pricingEdit,
  pending,
  onClose,
  onStatus,
  onSave,
  onDelete,
}: {
  plot: Plot;
  level: Level;
  pricingEdit: boolean;
  pending: boolean;
  onClose: () => void;
  onStatus: (s: PlotStatus) => void;
  onSave: (f: Fields) => void;
  onDelete: () => void;
}) {
  const start: Fields = {
    facing: plot.facing,
    width: plot.width,
    depth: plot.depth,
    roadWidth: plot.roadWidth,
    corner: plot.corner,
    park: plot.park,
    ratePerSqft: plot.ratePerSqft,
  };
  const [f, setF] = useState<Fields>(start);
  const set = (patch: Partial<Fields>) => setF((x) => ({ ...x, ...patch }));
  const fro = level !== "edit";
  const sqft = Math.round((f.width || 0) * (f.depth || 0));
  const dirty = JSON.stringify(f) !== JSON.stringify(start);
  const canSave = level === "edit" || pricingEdit;

  return (
    <form
      className="card pform"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(f);
      }}
    >
      <div className="sheet-h">
        <h3>Plot {plot.no}</h3>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="pe-sec">
        <b>Status</b>
        <StatusButtons current={plot.status} from={[plot.status]} level={level} pending={pending} onPick={onStatus} />
        <span className="meta">{STATUS_HELP[plot.status]}. Pressing a status saves it straight away.</span>
      </div>

      <div className="pe-sec">
        <b>Size and price</b>
        <div className="pf2">
          <label className="field" htmlFor="pp_width">
            Width (ft)
            <input id="pp_width" type="number" min={1} step="any" disabled={fro} value={f.width} onChange={(e) => set({ width: Number(e.target.value) })} />
          </label>
          <label className="field" htmlFor="pp_depth">
            Depth (ft)
            <input id="pp_depth" type="number" min={1} step="any" disabled={fro} value={f.depth} onChange={(e) => set({ depth: Number(e.target.value) })} />
          </label>
        </div>
        <label className="field" htmlFor="pp_rate">
          Rate (₹ per sq ft)
          <input id="pp_rate" type="number" min={0} disabled={!pricingEdit} value={f.ratePerSqft} onChange={(e) => set({ ratePerSqft: Number(e.target.value) })} />
        </label>
        <div className="pe-sum">
          <span>
            <span className="meta">Area</span>
            <b className="num">{sqft.toLocaleString("en-IN")} sq ft</b>
          </span>
          <span>
            <span className="meta">Price</span>
            <b className="num">{inr(Math.round(f.ratePerSqft * sqft))}</b>
          </span>
        </div>
      </div>

      <div className="pe-sec">
        <b>Other details</b>
        <div className="pf2">
          <label className="field" htmlFor="pp_facing">
            Facing
            <select id="pp_facing" disabled={fro} value={f.facing} onChange={(e) => set({ facing: e.target.value })}>
              {FACINGS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="field" htmlFor="pp_road">
            Road in front
            <select id="pp_road" disabled={fro} value={f.roadWidth} onChange={(e) => set({ roadWidth: Number(e.target.value) })}>
              {ROAD_WIDTHS.map((o) => (
                <option key={o} value={o}>
                  {o} ft
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="chks">
          <label className="chk">
            <input type="checkbox" disabled={fro} checked={f.corner} onChange={(e) => set({ corner: e.target.checked })} /> Corner plot
          </label>
          <label className="chk">
            <input type="checkbox" disabled={fro} checked={f.park} onChange={(e) => set({ park: e.target.checked })} /> Faces the park
          </label>
        </div>
      </div>

      {canSave && (
        <div className="tbar">
          <button className="btn" type="submit" disabled={pending || !dirty}>
            {pending ? "Saving…" : "Save changes"}
          </button>
          {dirty && (
            <button type="button" className="btn ghost sm" disabled={pending} onClick={() => setF(start)}>
              Undo
            </button>
          )}
        </div>
      )}
      {level === "status" && !pricingEdit && <p className="ronote">Your role can change the status only.</p>}
      {level === "edit" && (
        <button type="button" className="pe-del" disabled={pending} onClick={onDelete}>
          Delete this plot
        </button>
      )}
    </form>
  );
}

/* ---------- Several plots ---------- */

function ManyPanel({
  plots,
  level,
  pricingEdit,
  pending,
  onClear,
  onStatus,
  onApply,
}: {
  plots: Plot[];
  level: Level;
  pricingEdit: boolean;
  pending: boolean;
  onClear: () => void;
  onStatus: (s: PlotStatus) => void;
  onApply: (c: { facing?: string; rate?: number }) => void;
}) {
  const [facing, setFacing] = useState("");
  const [rate, setRate] = useState("");
  const fro = level !== "edit";
  const nos = plots.map((p) => p.no).sort((a, b) => a - b);
  const same = plots.every((p) => p.status === plots[0]!.status) ? plots[0]!.status : null;
  const from = [...new Set(plots.map((p) => p.status))];

  return (
    <form
      className="card bulk"
      onSubmit={(e) => {
        e.preventDefault();
        onApply({ facing: facing || undefined, rate: rate === "" ? undefined : Number(rate) });
      }}
    >
      <div className="sheet-h">
        <h3>{plots.length} plots selected</h3>
        <button type="button" className="btn ghost sm" onClick={onClear}>
          Clear
        </button>
      </div>
      <p className="meta num">Plots {nos.join(", ")}</p>

      <div className="pe-sec">
        <b>Set the status of all of them</b>
        <StatusButtons current={same} from={from} level={level} pending={pending} onPick={onStatus} />
        <span className="meta">Saves straight away.</span>
      </div>

      {(!fro || pricingEdit) && (
        <div className="pe-sec">
          <b>Change other details</b>
          {!fro && (
            <label className="field" htmlFor="bkFacing">
              Facing
              <select id="bkFacing" value={facing} onChange={(e) => setFacing(e.target.value)}>
                <option value="">Keep as it is</option>
                {FACINGS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          )}
          {pricingEdit && (
            <label className="field" htmlFor="bkRate">
              Rate (₹ per sq ft)
              <input id="bkRate" type="number" min={0} placeholder="Keep as it is" value={rate} onChange={(e) => setRate(e.target.value)} />
            </label>
          )}
          <button className="btn" type="submit" disabled={pending || (!facing && rate === "")}>
            {pending ? "Saving…" : `Apply to ${plots.length} plots`}
          </button>
        </div>
      )}
    </form>
  );
}
