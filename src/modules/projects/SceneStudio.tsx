"use client";

/**
 * 3D STUDIO, as a scene studio (/admin/projects/[id]/3d).
 *
 * Shows the same aerial picture visitors see on the website's layout page
 * (/projects/[slug]/layout), with its landmark pins:
 *   blue pins    things inside the layout (entrance arch, park, clubhouse)
 *   orange pins  nearby places, with distance and drive time (school, temple)
 * Drag a pin to move it, click it to edit it, then Save scene. Nothing reaches
 * the website until Save. Pins are stored in projects.landmarks.
 */
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { makeProjection, SCENE_H, SCENE_PLOT_COLOURS, SCENE_W, scenePoints } from "@/lib/aerial-geometry";
import { plotPolygon } from "@/lib/layout-geometry";
import { useToast } from "@/modules/admin/Toast";
import type { Landmark, PublicPlot } from "@/types/content";
import { saveLandmarks } from "./actions";

type Pin = Landmark & { id: string };

const ICONS = ["🌳", "🏛️", "🏡", "🏊", "🛝", "🛕", "🏫", "🎓", "🏥", "⛽", "🛒", "🥐", "🚌", "🚆", "✈️", "🛣️", "🏙️", "🏢", "🏭", "📍"];
const strip = (list: Pin[]): Landmark[] => list.map((p) => Object.fromEntries(Object.entries(p).filter(([k, v]) => k !== "id" && v !== undefined)) as Landmark);
const clampPct = (n: number) => Math.round(Math.min(99, Math.max(1, n)) * 10) / 10;

type Props = {
  projectId: string;
  name: string;
  websiteHref: string | null;
  plots: PublicPlot[];
  /** Aerial background as SVG markup, drawn from numbers only (lib/aerial-art.ts). */
  art: string;
  pano: string;
  initial: Landmark[];
  canEdit: boolean;
};

export function SceneStudio({ projectId, name, websiteHref, plots, art, pano, initial, canEdit }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const start0 = useMemo(() => initial.map((l, i) => ({ ...l, id: `p${i}` })), [initial]);
  const [pins, setPins] = useState<Pin[]>(start0);
  const [base, setBase] = useState<Pin[]>(start0);
  const [selId, setSelId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);

  const P = useMemo(() => makeProjection(plots.length), [plots.length]);
  const park = useMemo(() => {
    const c = P.pt(17, -2.5);
    return { x: (c[0] / SCENE_W) * 100, y: (c[1] / SCENE_H) * 100 };
  }, [P]);
  const where = (l: Landmark) => (l.anchor === "park" ? park : { x: l.x ?? 50, y: l.y ?? 50 });

  const sel = pins.find((p) => p.id === selId) ?? null;
  const dirty = JSON.stringify(strip(pins)) !== JSON.stringify(strip(base));

  // Warn before leaving with unsaved pins.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (id: string, patch: Partial<Landmark>) => setPins((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  function moveTo(id: string, x: number, y: number) {
    setPins((list) => list.map((p) => (p.id === id ? { ...p, anchor: undefined, x: clampPct(x), y: clampPct(y) } : p)));
  }

  function addPin(kind: "amenity" | "near") {
    const id = `n${Date.now()}`;
    const pin: Pin =
      kind === "amenity"
        ? { id, name: "", icon: "🏛️", type: "amenity", note: "Inside the layout", x: 50, y: 70 }
        : { id, name: "", icon: "📍", km: 1, min: 3, x: 50, y: 38 };
    setPins((list) => [...list, pin]);
    setSelId(id);
  }

  function save() {
    setErr("");
    start(async () => {
      const r = await saveLandmarks(projectId, strip(pins));
      if (!r.ok) {
        setErr(r.error);
        return;
      }
      setBase(pins);
      toast.show(r.message);
      router.refresh();
    });
  }

  /* ---------- Dragging pins ---------- */
  function pct(e: React.PointerEvent) {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }
  function onPinDown(e: React.PointerEvent, id: string) {
    e.preventDefault();
    setSelId(id);
    if (!canEdit) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = { id, x: e.clientX, y: e.clientY, moved: false };
  }
  function onPinMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    d.moved = true;
    const { x, y } = pct(e);
    moveTo(d.id, x, y);
  }
  function onPinKey(e: React.KeyboardEvent, p: Pin) {
    if (!canEdit) return;
    const step = e.shiftKey ? 2 : 0.5;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    const at = where(p);
    moveTo(p.id, at.x + d[0]!, at.y + d[1]!);
  }

  return (
    <>
      <p className="meta pe-steps">
        <b>1.</b> Drag a pin to where it belongs on the picture. <b>2.</b> Click a pin to change its name, icon or distance. <b>3.</b> Press Save scene: the
        website&apos;s layout page shows it straight away.
      </p>
      <div className="ped">
        <div className="card pcanvas">
          <div className="pe-top">
            <div className="ss-key">
              <span>
                <i className="ss-sw am" /> Inside the layout
              </span>
              <span>
                <i className="ss-sw" /> Nearby place
              </span>
            </div>
            {canEdit && (
              <div className="tbar">
                <button type="button" className="btn ghost sm" onClick={() => addPin("amenity")}>
                  + Inside the layout
                </button>
                <button type="button" className="btn ghost sm" onClick={() => addPin("near")}>
                  + Nearby place
                </button>
              </div>
            )}
          </div>

          <div ref={stageRef} className="ss-stage" onPointerDown={(e) => e.target === e.currentTarget && setSelId(null)}>
            <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} aria-label={`${name}: the aerial picture from the website`} role="img" onPointerDown={() => setSelId(null)}>
              {pano ? (
                <image href={pano} width={SCENE_W} height={SCENE_H} preserveAspectRatio="xMidYMid slice" />
              ) : (
                <g dangerouslySetInnerHTML={{ __html: art }} />
              )}
              {plots.map((p, i) => (
                <polygon key={p.no} points={scenePoints(P.poly(plotPolygon(i)))} fill={SCENE_PLOT_COLOURS[p.status][0]} fillOpacity=".85" stroke="#fff" strokeWidth="2.5" />
              ))}
            </svg>
            <div className="ss-pins lms-compact">
              {pins.map((p) => {
                const at = where(p);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`ss-pin lm${p.type === "amenity" ? " am" : ""}${p.id === selId ? " on" : ""}`}
                    style={{ left: `${at.x}%`, top: `${at.y}%` }}
                    aria-label={`${p.name || "New pin"}. ${canEdit ? "Drag to move, or use the arrow keys." : ""}`}
                    aria-pressed={p.id === selId}
                    onPointerDown={(e) => onPinDown(e, p.id)}
                    onPointerMove={onPinMove}
                    onPointerUp={() => (drag.current = null)}
                    onPointerCancel={() => (drag.current = null)}
                    onKeyDown={(e) => onPinKey(e, p)}
                  >
                    <span className="lm-ln" />
                    <span className="lm-dot" />
                    <span className="lm-card">
                      <span className="lm-ic" aria-hidden="true">
                        {p.icon}
                      </span>
                      <span className="lm-tx">
                        <b>{p.name || "New pin"}</b>
                        <small>{p.type === "amenity" ? (p.note || "Inside the layout") : `${p.km ?? 0} km | ${p.min ?? 0} min`}</small>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pe-foot">
            <span className="meta">
              {canEdit ? "Pins can also be moved with the arrow keys (hold Shift for bigger steps). Labels that overlap here are spread out automatically on the website." : "View only for your role."}
            </span>
            {websiteHref && (
              <a className="btn ghost sm" href={websiteHref} target="_blank" rel="noopener noreferrer">
                See it on the website ↗
              </a>
            )}
          </div>
        </div>

        <aside className="ped-side">
          {sel ? (
            <PinForm
              key={sel.id}
              pin={sel}
              ro={!canEdit}
              onChange={(patch) => update(sel.id, patch)}
              onPark={(on) => update(sel.id, on ? { anchor: "park" } : { anchor: undefined, x: clampPct(park.x), y: clampPct(park.y) })}
              onRemove={() => {
                setPins((list) => list.filter((p) => p.id !== sel.id));
                setSelId(null);
              }}
              onDone={() => setSelId(null)}
            />
          ) : (
            <div className="card" style={{ display: "grid", gap: 10 }}>
              <h3>Pins on the picture</h3>
              {pins.length ? (
                <div className="ss-list">
                  {pins.map((p) => (
                    <button key={p.id} type="button" className="ss-row" onClick={() => setSelId(p.id)}>
                      <span className={`ss-ic${p.type === "amenity" ? " am" : ""}`} aria-hidden="true">
                        {p.icon}
                      </span>
                      <span>
                        <b>{p.name || "New pin"}</b>
                        <span className="meta">{p.type === "amenity" ? (p.anchor === "park" ? "Inside · on the park" : "Inside the layout") : `${p.km ?? 0} km · ${p.min ?? 0} min away`}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="meta">No pins yet. Add the entrance, park or a nearby school with the buttons above the picture.</p>
              )}
            </div>
          )}

          {canEdit && (
            <div className={`card ss-save${dirty ? " dirty" : ""}`}>
              <span className="meta" role="status">
                {dirty ? "You have changes that aren't on the website yet." : "Saved. This is what the website shows."}
              </span>
              {err && <p className="err">{err}</p>}
              <div className="tbar">
                <button type="button" className="btn" disabled={!dirty || pending} onClick={save}>
                  {pending ? "Saving…" : "Save scene"}
                </button>
                {dirty && (
                  <button
                    type="button"
                    className="btn ghost sm"
                    disabled={pending}
                    onClick={() => {
                      setPins(base);
                      setSelId(null);
                      setErr("");
                    }}
                  >
                    Discard changes
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
      {toast.node}
    </>
  );
}

/* ---------- Editing one pin ---------- */

function PinForm({
  pin,
  ro,
  onChange,
  onPark,
  onRemove,
  onDone,
}: {
  pin: Pin;
  ro: boolean;
  onChange: (patch: Partial<Landmark>) => void;
  onPark: (on: boolean) => void;
  onRemove: () => void;
  onDone: () => void;
}) {
  const inside = pin.type === "amenity";
  return (
    <div className="card pform">
      <div className="sheet-h">
        <h3>{pin.name || "New pin"}</h3>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onDone}>
          ✕
        </button>
      </div>

      <div className="pe-sec">
        <b>What is it?</b>
        <div className="seg" role="group" aria-label="Kind of pin">
          <button type="button" className={inside ? "on" : undefined} aria-pressed={inside} disabled={ro} onClick={() => onChange({ type: "amenity", note: pin.note || "Inside the layout" })}>
            Inside the layout
          </button>
          <button
            type="button"
            className={!inside ? "on" : undefined}
            aria-pressed={!inside}
            disabled={ro}
            onClick={() => {
              if (pin.anchor === "park") onPark(false);
              onChange({ type: undefined, note: undefined, km: pin.km ?? 1, min: pin.min ?? 3 });
            }}
          >
            Nearby place
          </button>
        </div>
        <label className="field" htmlFor="pin_name">
          Name
          <input id="pin_name" maxLength={60} disabled={ro} value={pin.name} placeholder={inside ? "For example Entrance arch" : "For example Govt. School"} onChange={(e) => onChange({ name: e.target.value })} autoFocus={!pin.name} />
        </label>
      </div>

      <div className="pe-sec">
        <b>Icon</b>
        <div className="ss-icons" role="group" aria-label="Icon">
          {ICONS.map((ic) => (
            <button key={ic} type="button" className={pin.icon === ic ? "on" : undefined} aria-pressed={pin.icon === ic} disabled={ro} onClick={() => onChange({ icon: ic })}>
              {ic}
            </button>
          ))}
        </div>
        <label className="field" htmlFor="pin_icon">
          Or type any emoji
          <input id="pin_icon" maxLength={8} disabled={ro} value={pin.icon} onChange={(e) => onChange({ icon: e.target.value })} />
        </label>
      </div>

      {inside ? (
        <div className="pe-sec">
          <b>Label under the name</b>
          <label className="field" htmlFor="pin_note">
            Short text
            <input id="pin_note" maxLength={60} disabled={ro} value={pin.note ?? ""} placeholder="Inside the layout" onChange={(e) => onChange({ note: e.target.value })} />
          </label>
          <label className="chk">
            <input type="checkbox" disabled={ro} checked={pin.anchor === "park"} onChange={(e) => onPark(e.target.checked)} /> Stick it to the park
          </label>
        </div>
      ) : (
        <div className="pe-sec">
          <b>How far is it?</b>
          <div className="pf2">
            <label className="field" htmlFor="pin_km">
              Distance (km)
              <input id="pin_km" type="number" min={0} step="0.1" disabled={ro} value={pin.km ?? ""} onChange={(e) => onChange({ km: e.target.value === "" ? undefined : Number(e.target.value) })} />
            </label>
            <label className="field" htmlFor="pin_min">
              Drive (minutes)
              <input id="pin_min" type="number" min={0} step="1" disabled={ro} value={pin.min ?? ""} onChange={(e) => onChange({ min: e.target.value === "" ? undefined : Number(e.target.value) })} />
            </label>
          </div>
        </div>
      )}

      <p className="meta">Drag the pin on the picture to move it. Changes are kept here until you press Save scene.</p>
      <div className="tbar">
        <button type="button" className="btn sm" onClick={onDone}>
          Done
        </button>
        {!ro && (
          <button type="button" className="pe-del" onClick={onRemove}>
            Remove this pin
          </button>
        )}
      </div>
    </div>
  );
}
