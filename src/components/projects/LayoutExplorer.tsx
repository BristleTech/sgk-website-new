"use client";

/**
 * LAYOUT EXPLORER: the full-screen aerial view of a layout where visitors
 * find a plot and see its status.
 *
 *  - Top bar: breadcrumbs, title, status chips (dim the other plots),
 *    "Show landmarks", "More filters", and "find a plot by number".
 *  - The view: drag to look around, + / − to zoom, arrow keys to pan.
 *    Plots are clickable; landmarks are labelled; STREET VIEW opens a street-level picture.
 *  - Plot panel: opens on the right (a bottom sheet on phones) with the plot
 *    number and status, and the next steps. The address changes to /plot/N,
 *    so the link can be shared.
 *
 * Client Component: all of this is interaction. It receives only the plot
 * number and status (PublicPlot); prices stay on the server. The background
 * picture is drawn on the server and passed in as `art`.
 *
 * How the view works: the scene is 2400 × 1000. It is scaled to cover the
 * view (× zoom) and moved with a CSS transform. Positions live in a ref
 * (not React state) so dragging doesn't re-render the page.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink, buttonClass } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { makeProjection, plotBadge, SCENE_H, SCENE_PLOT_COLOURS, SCENE_W, scenePoints } from "@/lib/aerial-geometry";
import { cn } from "@/lib/cn";
import { plotPolygon } from "@/lib/layout-geometry";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { PLOT_STATUS_LABEL, type Landmark, type PlotStatus, type PublicPlot } from "@/types/content";

type Props = {
  project: { slug: string; name: string };
  plots: PublicPlot[];
  counts: Record<PlotStatus, number>;
  landmarks: Landmark[];
  /** Background picture (server-rendered <g> for the 2400 × 1000 scene). */
  art: ReactNode;
  /** Street-level picture (server-rendered <svg>). */
  streetArt: ReactNode;
  /** Plot to open on arrival (/plot/N), or null for /layout. */
  initialPlot: number | null;
  siteUrl: string;
};

const STATUSES = Object.keys(PLOT_STATUS_LABEL) as PlotStatus[];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ZOOM_STEP = 1.35;
const ZOOM_MAX = 3.2;

/** The view's position: zoom, offset, and sizes measured on the last update. */
type ViewState = { z: number; tx: number | null; ty: number | null; W: number; H: number; s: number; Ws: number; Hs: number; lw: number; lc: boolean | null };

export function LayoutExplorer({ project, plots, counts, landmarks, art, streetArt, initialPlot, siteUrl }: Props) {
  const [status, setStatus] = useState<"all" | PlotStatus>("all");
  const [showLm, setShowLm] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [sel, setSel] = useState<number | null>(initialPlot);
  const [found, setFound] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [street, setStreet] = useState(false);
  const [note, setNote] = useState("");
  const [tip, setTip] = useState<{ no: number; x: number; y: number } | null>(null);
  const reduced = usePrefersReducedMotion();

  const viewRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lmsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const svBtnRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const v = useRef<ViewState>({ z: 1, tx: null, ty: null, W: 0, H: 0, s: 1, Ws: 0, Hs: 0, lw: 0, lc: null });

  const base = `/projects/${project.slug}`;
  const P = useMemo(() => makeProjection(plots.length), [plots.length]);
  // Centre and badge size of every plot, by index, in scene pixels.
  const badges = useMemo(() => plots.map((_, i) => plotBadge(P, i)), [plots, P]);
  const indexOf = useMemo(() => new Map(plots.map((p, i) => [p.no, i])), [plots]);
  const numbers = useMemo(() => plots.map((p) => p.no).sort((a, b) => a - b), [plots]);
  const selPlot = sel == null ? null : (plots[indexOf.get(sel) ?? -1] ?? null);

  // Landmark positions in % of the scene ("park" ones sit on the park).
  const lms = useMemo(
    () =>
      landmarks.map((l) => {
        if (l.anchor === "park") {
          const c = P.pt(17, -2.5);
          return { ...l, px: (c[0] / SCENE_W) * 100, py: (c[1] / SCENE_H) * 100 };
        }
        return { ...l, px: l.x ?? 50, py: l.y ?? 50 };
      }),
    [landmarks, P],
  );

  /* ---------- Pan and zoom ---------- */

  /** Space the open panel takes from the view, so a plot never hides behind it. */
  const pad = useCallback(() => {
    const pn = panelRef.current;
    const view = viewRef.current;
    if (!pn || !view) return { r: 0, b: 0 };
    if (window.innerWidth < 760) return { r: 0, b: Math.max(0, view.getBoundingClientRect().bottom - (window.innerHeight - pn.offsetHeight)) };
    return { r: pn.offsetWidth + 24, b: 0 };
  }, []);

  /** Landmark labels: placed left to right, lifted a row whenever they would overlap one already placed. */
  const layoutLabels = useCallback(() => {
    const L = lmsRef.current;
    const view = viewRef.current;
    const s = v.current;
    if (!L || !view || !s.Ws) return;
    const compact = view.clientWidth < 640;
    s.lw = s.Ws;
    s.lc = compact;
    L.classList.toggle("lms-compact", compact);
    if (L.hidden) return;
    const items = [...L.querySelectorAll<HTMLElement>(".lm")]
      .map((el) => ({
        el,
        x: (Number(el.dataset.x) / 100) * s.Ws,
        y: (Number(el.dataset.y) / 100) * s.Hs,
        card: el.querySelector<HTMLElement>(".lm-card"),
      }))
      .sort((a, b) => a.x - b.x);
    const placed: { l: number; r: number; t: number; b: number }[] = [];
    const gap = compact ? 5 : 9;
    for (const it of items) {
      if (!it.card) continue;
      const w = it.card.offsetWidth;
      const h = it.card.offsetHeight;
      const left = clamp(it.x - 14, 4, s.Ws - w - 4);
      let top = it.y - h - (compact ? 22 : 36);
      const hits = () => placed.some((r) => left < r.r + gap && left + w + gap > r.l && top < r.b + gap && top + h + gap > r.t);
      for (let n = 0; n < 12 && hits(); n++) top -= h + gap;
      placed.push({ l: left, r: left + w, t: top, b: top + h });
      Object.assign(it.card.style, { left: `${left}px`, top: `${top}px` });
      const ln = it.el.querySelector<HTMLElement>(".lm-ln");
      const dot = it.el.querySelector<HTMLElement>(".lm-dot");
      if (ln) Object.assign(ln.style, { left: `${it.x}px`, top: `${top + h}px`, height: `${Math.max(0, it.y - top - h)}px` });
      if (dot) Object.assign(dot.style, { left: `${it.x}px`, top: `${it.y}px` });
    }
  }, []);

  /** Fits the scene to the view, keeps it inside the edges, and moves it. */
  const apply = useCallback(
    (anim = false) => {
      const view = viewRef.current;
      const st = stageRef.current;
      if (!view || !st) return;
      const W = view.clientWidth;
      const H = view.clientHeight;
      if (!W || !H) return;
      const s0 = v.current;
      const s = Math.max(H / SCENE_H, W / SCENE_W) * s0.z;
      const Ws = SCENE_W * s;
      const Hs = SCENE_H * s;
      const p = pad();
      // First time: centred across, showing the bottom (the layout is in the lower half).
      if (s0.tx == null || s0.ty == null) {
        s0.tx = (W - Ws) / 2;
        s0.ty = H - Hs;
      }
      s0.tx = clamp(s0.tx, Math.min(0, W - Ws - p.r), 0);
      s0.ty = clamp(s0.ty, Math.min(0, H - Hs - p.b), 0);
      Object.assign(s0, { W, H, s, Ws, Hs });
      st.style.transition = anim && !reduced ? "transform .45s cubic-bezier(.2,.7,.2,1)" : "none";
      st.style.width = `${Ws}px`;
      st.style.height = `${Hs}px`;
      st.style.transform = `translate3d(${s0.tx}px,${s0.ty}px,0)`;
      // Let the page scroll with a finger unless the view is zoomed in (then a finger pans).
      view.style.touchAction = s0.z > 1 || p.b ? "none" : "pan-y";
      if (Math.abs(s0.lw - Ws) > 0.5 || s0.lc !== W < 640) layoutLabels();
    },
    [pad, layoutLabels, reduced],
  );

  const zoom = useCallback(
    (f: number) => {
      const s0 = v.current;
      const z = clamp(s0.z * f, 1, ZOOM_MAX);
      if (z === s0.z || s0.tx == null || s0.ty == null) return;
      // Zoom around the middle of the view.
      const rx = (s0.W / 2 - s0.tx) / s0.Ws;
      const ry = (s0.H / 2 - s0.ty) / s0.Hs;
      s0.z = z;
      const s = Math.max(s0.H / SCENE_H, s0.W / SCENE_W) * z;
      s0.tx = s0.W / 2 - rx * SCENE_W * s;
      s0.ty = s0.H / 2 - ry * SCENE_H * s;
      apply(true);
    },
    [apply],
  );

  const zoomButton = (act: "in" | "out" | "reset") => {
    if (act === "in") return zoom(ZOOM_STEP);
    if (act === "out") return zoom(1 / ZOOM_STEP);
    Object.assign(v.current, { z: 1, tx: null, ty: null });
    apply(true);
  };

  /** Scrolls the view just enough to bring a plot into sight. */
  const show = useCallback(
    (no: number) => {
      const i = indexOf.get(no);
      const b = i == null ? undefined : badges[i];
      const s0 = v.current;
      if (!b || s0.tx == null || s0.ty == null || !s0.W) return;
      const p = pad();
      const m = 56;
      const sx = s0.tx + b.cx * s0.s;
      const sy = s0.ty + b.cy * s0.s;
      const xr = s0.W - p.r - m;
      const yr = s0.H - p.b - m;
      if (sx < m) s0.tx += m - sx;
      else if (sx > xr) s0.tx -= sx - xr;
      if (sy < m) s0.ty += m - sy;
      else if (sy > yr) s0.ty -= sy - yr;
      apply(true);
    },
    [apply, badges, indexOf, pad],
  );

  /* ---------- Selecting plots ---------- */

  const lastSel = useRef<number | null>(initialPlot);
  const select = useCallback(
    (no: number | null) => {
      setSel(no);
      setNote("");
      setTip(null);
      // Change the address without a page load, so /plot/N can be shared or bookmarked.
      window.history.replaceState(null, "", no == null ? `${base}/layout` : `${base}/plot/${no}`);
    },
    [base],
  );
  const step = (d: number) => {
    const i = sel == null ? -1 : numbers.indexOf(sel);
    const no = numbers[(i + d + numbers.length) % numbers.length];
    if (no != null) select(no);
  };

  // When the panel opens, changes plot or closes: move focus and keep the plot in sight.
  useEffect(() => {
    const prev = lastSel.current;
    lastSel.current = sel;
    apply(true);
    if (sel != null) {
      if (prev == null) titleRef.current?.focus({ preventScroll: true });
      show(sel);
    } else if (prev != null) {
      viewRef.current?.querySelector<SVGGElement>(`.pp[data-no="${prev}"]`)?.focus({ preventScroll: true });
    }
    // Only when the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  /* ---------- Find a plot by number ---------- */

  const find = (raw: string, open: boolean) => {
    const text = raw.trim();
    if (!text) {
      setFound(null);
      setMsg("");
      return;
    }
    const n = parseInt(text.replace(/\D/g, ""), 10);
    if (!indexOf.has(n)) {
      setFound(null);
      setMsg(`No plot ${Number.isNaN(n) ? text : n} in ${project.name}. Plots run from ${numbers[0]} to ${numbers[numbers.length - 1]}.`);
      return;
    }
    setFound(n);
    setMsg(open ? "" : `Plot ${n} is highlighted. Press Enter to open it.`);
    if (open) select(n);
    else show(n);
  };

  /* ---------- Mount: sizing, dragging, keys ---------- */

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const ro = new ResizeObserver(() => apply());
    ro.observe(view);
    apply();
    layoutLabels();
    // Label sizes change once the web fonts arrive.
    document.fonts?.ready.then(() => {
      v.current.lw = 0;
      apply();
    });

    let drag: { x: number; y: number; tx: number; ty: number; id: number; moved: boolean } | null = null;
    let justDragged = false;
    const isUi = (t: EventTarget | null) => t instanceof Element && !!t.closest("[data-ui]");

    const down = (e: PointerEvent) => {
      if (e.button || isUi(e.target)) return;
      drag = { x: e.clientX, y: e.clientY, tx: v.current.tx ?? 0, ty: v.current.ty ?? 0, id: e.pointerId, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 6) return; // a small wobble is still a click
        drag.moved = true;
        try {
          view.setPointerCapture(e.pointerId);
        } catch {}
        view.classList.add("cursor-grabbing");
        setTip(null);
      }
      v.current.tx = drag.tx + dx;
      v.current.ty = drag.ty + dy;
      apply();
    };
    const end = () => {
      if (!drag) return;
      if (drag.moved) {
        justDragged = true;
        setTimeout(() => (justDragged = false), 0);
      }
      drag = null;
      view.classList.remove("cursor-grabbing");
    };
    // A drag that ends over a plot must not also open it.
    const swallowClick = (e: MouseEvent) => {
      if (justDragged) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    const keys = (e: KeyboardEvent) => {
      if (e.target !== view) return;
      const k = ({ ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] } as Record<string, [number, number]>)[e.key];
      if (k) {
        e.preventDefault();
        v.current.tx = (v.current.tx ?? 0) + k[0];
        v.current.ty = (v.current.ty ?? 0) + k[1];
        apply(true);
      }
      if (e.key === "+" || e.key === "=") zoom(ZOOM_STEP);
      if (e.key === "-") zoom(1 / ZOOM_STEP);
    };
    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", end);
    view.addEventListener("pointercancel", end);
    view.addEventListener("click", swallowClick, true);
    view.addEventListener("keydown", keys);
    return () => {
      ro.disconnect();
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", end);
      view.removeEventListener("pointercancel", end);
      view.removeEventListener("click", swallowClick, true);
      view.removeEventListener("keydown", keys);
    };
  }, [apply, layoutLabels, zoom]);

  // Re-place labels when they are switched back on.
  useEffect(() => {
    if (showLm) layoutLabels();
  }, [showLm, layoutLabels]);

  // Escape closes the top-most layer: street view, then filters, then the plot panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (street) {
        setStreet(false);
        requestAnimationFrame(() => svBtnRef.current?.focus());
      } else if (sheet) setSheet(false);
      else if (sel != null) select(null);
      else return;
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [street, sheet, sel, select]);

  useEffect(() => {
    if (street) backRef.current?.focus();
  }, [street]);

  /** Tooltip over a plot, placed in view pixels. */
  const tipFor = (no: number) => {
    const i = indexOf.get(no);
    const b = i == null ? undefined : badges[i];
    const s0 = v.current;
    if (!b || s0.tx == null || s0.ty == null) return null;
    return { no, x: s0.tx + b.cx * s0.s, y: s0.ty + b.cy * s0.s - 26 * Math.max(0.6, s0.s) };
  };
  const tipPlot = tip ? plots[indexOf.get(tip.no) ?? -1] : undefined;

  const here = sel == null ? `${base}/layout` : `${base}/plot/${sel}`;
  const loginHref = `/login?next=${encodeURIComponent(here)}`;

  return (
    <div className="flex h-[calc(100svh-var(--hdr-h))] min-h-[520px] flex-col" data-plot-open={sel != null ? "" : undefined}>
      {/* ---------- Top bar ---------- */}
      <div className="grid min-w-0 gap-2 border-b border-line bg-surface px-[max(16px,env(safe-area-inset-left,0px))] py-2.5 max-[759px]:gap-1.5 max-[759px]:py-2">
        <div className="min-w-0">
          <Breadcrumbs
            className="mb-[3px] text-xs max-[759px]:text-[11.5px]"
            items={[{ label: "Projects", href: "/projects" }, { label: project.name, href: base }, { label: "Layout" }]}
          />
          <h1 className="m-0 text-[clamp(19px,2.4vw,26px)] leading-[1.15] max-[759px]:text-[19px]">{project.name} layout</h1>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-2">
          <div role="group" aria-label="Filter plots by status" className="scrollbar-none flex min-w-0 max-w-full gap-1.5 overflow-x-auto p-0.5 max-[759px]:flex-[1_0_100%]">
            {(["all", ...STATUSES] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={status === k}
                onClick={() => setStatus(k)}
                className="inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface px-[11px] py-[7px] font-body text-[12.5px] font-semibold leading-none text-fg aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg"
              >
                {k !== "all" && <span className="inline-block size-[11px] flex-none rounded-[3px]" style={{ background: SCENE_PLOT_COLOURS[k][0] }} />}
                {k === "all" ? "All" : PLOT_STATUS_LABEL[k]} <span className="tabular-nums">{k === "all" ? plots.length : counts[k]}</span>
              </button>
            ))}
          </div>
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold">
            <input type="checkbox" checked={showLm} onChange={(e) => setShowLm(e.target.checked)} className="size-4 accent-accent" /> Show landmarks
          </label>
          <Button variant="ghost" size="sm" aria-expanded={sheet} aria-controls="lx-filters" onClick={() => setSheet((o) => !o)}>
            More filters
          </Button>
          <form
            role="search"
            autoComplete="off"
            className="ml-auto flex flex-none gap-1.5 max-[759px]:ml-0"
            onSubmit={(e) => {
              e.preventDefault();
              find(new FormData(e.currentTarget).get("plot")?.toString() ?? "", true);
            }}
          >
            <label htmlFor="px-search" className="sr-only">
              Find a plot by number
            </label>
            <input
              id="px-search"
              name="plot"
              inputMode="numeric"
              placeholder="Plot no."
              aria-describedby="px-msg"
              onChange={(e) => find(e.target.value, false)}
              className="w-[104px] rounded-full border border-line bg-bg px-3 py-[7px] font-body text-sm text-fg max-[759px]:w-[84px]"
            />
            <Button type="submit" size="sm" aria-label="Find plot" className="max-[759px]:px-[11px]">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="min-[760px]:hidden">
                <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
                <path d="M15.5 15.5 L21 21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <span className="max-[759px]:hidden">Find</span>
            </Button>
          </form>
        </div>
        <p id="px-msg" aria-live="polite" className="m-0 text-[12.5px] text-muted empty:hidden">
          {msg}
        </p>
      </div>

      {/* ---------- The aerial view ---------- */}
      <div
        ref={viewRef}
        tabIndex={0}
        aria-label={`${project.name} aerial view`}
        aria-describedby="px-help"
        className="relative min-h-0 flex-1 cursor-grab select-none overflow-hidden bg-[#6b9645] outline-none [touch-action:pan-y] focus-visible:shadow-[inset_0_0_0_3px_var(--gold)]"
        onClick={(e) => {
          // A click on empty ground closes the panel.
          if (sel != null && e.target instanceof Element && !e.target.closest(".pp,[data-ui],a,button,input,label,.lm")) select(null);
        }}
        onPointerOver={(e) => {
          const g = e.target instanceof Element ? e.target.closest<SVGGElement>(".pp") : null;
          if (g && e.pointerType === "mouse") setTip(tipFor(Number(g.dataset.no)));
        }}
        onPointerOut={(e) => {
          const g = e.target instanceof Element ? e.target.closest(".pp") : null;
          const to = e.relatedTarget instanceof Element ? e.relatedTarget.closest(".pp") : null;
          if (g && g !== to) setTip(null);
        }}
      >
        <div ref={stageRef} className="absolute left-0 top-0 will-change-transform">
          <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none" className="block size-full" role="group" aria-label={`${project.name} plots`}>
            {art}
            <g>
              {plots.map((p, i) => {
                const b = badges[i];
                if (!b) return null;
                const on = status === "all" || p.status === status;
                const [fill, badge] = SCENE_PLOT_COLOURS[p.status];
                return (
                  <g
                    key={p.no}
                    className={cn("pp", !on && "dim", sel === p.no && "sel", found === p.no && "fnd")}
                    data-no={p.no}
                    tabIndex={0}
                    role="button"
                    aria-pressed={sel === p.no}
                    aria-label={`Plot ${p.no}, ${PLOT_STATUS_LABEL[p.status]}${on ? "" : ", filtered out"}`}
                    onClick={() => select(p.no)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        select(p.no);
                      }
                    }}
                    onFocus={() => {
                      show(p.no);
                      setTimeout(() => setTip((t) => (document.activeElement?.getAttribute("data-no") === String(p.no) ? tipFor(p.no) : t)), reduced ? 0 : 470);
                    }}
                    onBlur={() => setTip(null)}
                  >
                    <polygon points={scenePoints(P.poly(plotPolygon(i)))} fill={fill} />
                    <circle className="pp-ring" cx={b.cx.toFixed(0)} cy={b.cy.toFixed(0)} r={b.r.toFixed(1)} />
                    <g className="pp-bd">
                      <circle cx={b.cx.toFixed(0)} cy={b.cy.toFixed(0)} r={b.r.toFixed(1)} fill={badge} stroke="#fff" strokeWidth={(b.r / 9).toFixed(1)} />
                      <text x={b.cx.toFixed(0)} y={(b.cy + b.r * 0.36).toFixed(1)} textAnchor="middle" fontSize={(b.r * (p.no > 99 ? 0.8 : 1)).toFixed(1)}>
                        {p.no}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
          <div ref={lmsRef} hidden={!showLm} role="list" aria-label="Nearby landmarks" className="pointer-events-none absolute inset-0">
            {lms.map((l) => (
              <div key={l.name} role="listitem" className={cn("lm", l.type === "amenity" && "am")} data-x={l.px} data-y={l.py}>
                <span className="lm-ln" />
                <span className="lm-dot" />
                <span className="lm-card">
                  <span className="lm-ic" aria-hidden="true">
                    {l.icon}
                  </span>
                  <span className="lm-tx">
                    <b>{l.name}</b>
                    <small>{l.type === "amenity" ? (l.note ?? "Inside the layout") : `${l.km} km | ${l.min} min`}</small>
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Zoom buttons */}
        <div data-ui className="absolute right-3 top-3 z-[3] grid cursor-auto gap-1.5">
          {(
            [
              ["in", "Zoom in", "+"],
              ["out", "Zoom out", "−"],
              ["reset", "Reset view", "⟲"],
            ] as const
          ).map(([act, label, sign]) => (
            <button
              key={act}
              type="button"
              aria-label={label}
              onClick={() => zoomButton(act)}
              className="size-10 rounded-[10px] border-0 bg-white/95 font-body text-[19px] font-bold leading-none text-[#1d241b] shadow-[0_3px_10px_rgba(0,0,0,.2)] max-[759px]:size-9"
            >
              {sign}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div
          data-ui
          className="absolute left-3 top-[46px] z-[3] grid cursor-auto gap-[5px] rounded-[10px] bg-white/95 px-[11px] py-2 text-xs text-[#1d241b] shadow-[0_3px_10px_rgba(0,0,0,.2)] max-[759px]:grid-cols-2 max-[759px]:gap-x-2.5 max-[759px]:gap-y-1 max-[759px]:px-[9px] max-[759px]:py-[7px] max-[759px]:text-[11.5px]"
        >
          <b className="max-[759px]:col-span-full">Legend</b>
          {STATUSES.map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className="inline-block size-[11px] rounded-[3px]" style={{ background: SCENE_PLOT_COLOURS[k][0] }} />
              {PLOT_STATUS_LABEL[k]} <b className="tabular-nums">{counts[k]}</b>
            </span>
          ))}
        </div>

        {/* Street view button */}
        <button
          ref={svBtnRef}
          data-ui
          type="button"
          aria-label="Open street view"
          onClick={() => {
            setTip(null);
            setStreet(true);
          }}
          className="absolute bottom-[152px] right-4 z-[3] grid size-[76px] cursor-pointer place-content-center justify-items-center gap-0.5 rounded-full border-[3px] border-[#c98f00] bg-[#14472f] font-body text-[10.5px] font-extrabold leading-[1.15] tracking-[.04em] text-white shadow-[0_6px_18px_rgba(0,0,0,.3)] max-[759px]:right-3.5 max-[759px]:size-16 max-[759px]:text-[9px]"
        >
          <span aria-hidden="true" className="text-base text-[#f2c14e]">
            ⛰
          </span>
          STREET
          <br />
          VIEW
        </button>

        {/* Hover / focus tooltip */}
        {tip && tipPlot && (
          <div
            className="pointer-events-none absolute z-[4] flex -translate-x-1/2 -translate-y-full items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#141a12] px-2.5 py-1.5 text-[12.5px] text-white shadow-[0_4px_12px_rgba(0,0,0,.3)]"
            style={{ left: tip.x, top: tip.y }}
          >
            <span className="inline-block size-[11px] rounded-[3px]" style={{ background: SCENE_PLOT_COLOURS[tipPlot.status][0] }} />
            <b>Plot {tipPlot.no}</b> · {PLOT_STATUS_LABEL[tipPlot.status]}
          </div>
        )}

        {/* "More filters": legend and a sign-in prompt (finer filters need an account) */}
        {sheet && (
          <div
            id="lx-filters"
            data-ui
            className="absolute left-3 top-3 z-[9] max-h-[calc(100%-24px)] w-[min(320px,calc(100%-24px))] cursor-auto overflow-auto max-[759px]:fixed max-[759px]:inset-x-0 max-[759px]:bottom-0 max-[759px]:top-auto max-[759px]:z-[61] max-[759px]:max-h-[75svh] max-[759px]:w-auto"
          >
            <div className="grid gap-3 rounded-card border border-line bg-surface p-[18px] text-fg shadow-card max-[759px]:rounded-b-none max-[759px]:rounded-t-[18px]">
              <div className="flex items-center justify-between gap-2.5">
                <h2 className="text-[17px]">More filters</h2>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setSheet(false)}
                  className="grid size-9 place-items-center rounded-full border border-line bg-transparent text-fg"
                >
                  ✕
                </button>
              </div>
              <h3>Legend</h3>
              <ul className="grid gap-1.5 text-[13px] text-muted">
                {STATUSES.map((k) => (
                  <li key={k} className="flex items-center gap-2">
                    <span className="inline-block size-2.5 rounded-[3px]" style={{ background: SCENE_PLOT_COLOURS[k][0] }} />
                    {PLOT_STATUS_LABEL[k]} <b className="ml-auto text-fg tabular-nums">{counts[k]}</b>
                  </li>
                ))}
              </ul>
              <div className="grid gap-1 rounded-card border-[1.5px] border-lock bg-lock-soft p-4">
                <span className="text-[13.5px] font-semibold text-lock">🔒 Filters by facing, size and price</span>
                <p className="text-[13.5px] text-muted">Sign in to filter plots and see size, facing and price.</p>
                <ButtonLink href={loginHref} variant="gold" size="sm" className="mt-1 w-max">
                  Sign in
                </ButtonLink>
              </div>
            </div>
          </div>
        )}

        {/* Plot panel */}
        {selPlot && (
          <div
            ref={panelRef}
            data-ui
            role="dialog"
            aria-labelledby="pxp-title"
            className="absolute bottom-3 right-3 top-3 z-[8] flex w-[min(380px,calc(100%-24px))] cursor-auto flex-col overflow-hidden rounded-2xl border border-line bg-surface text-fg shadow-[0_12px_40px_rgba(0,0,0,.28)] motion-safe:animate-[px-in_.34s_cubic-bezier(.2,.8,.2,1)] max-[759px]:fixed max-[759px]:inset-x-0 max-[759px]:bottom-0 max-[759px]:top-auto max-[759px]:z-[60] max-[759px]:max-h-[66svh] max-[759px]:w-auto max-[759px]:rounded-b-none max-[759px]:rounded-t-[18px] max-[759px]:border-x-0 max-[759px]:border-b-0 max-[759px]:pb-[env(safe-area-inset-bottom,0px)] max-[759px]:motion-safe:animate-[px-up_.34s_cubic-bezier(.2,.8,.2,1)]"
          >
            <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-2 border-b border-line p-3 max-[759px]:px-3 max-[759px]:py-2.5">
              <button type="button" aria-label="Previous plot" onClick={() => step(-1)} className="size-[38px] rounded-full border border-line bg-surface text-[22px] leading-none text-fg">
                ‹
              </button>
              <div className="flex min-w-0 flex-wrap items-center justify-center gap-2">
                <h2 id="pxp-title" ref={titleRef} tabIndex={-1} className="m-0 text-[21px] outline-none">
                  Plot {selPlot.no}
                </h2>
                <span className="inline-block rounded-full px-2.5 py-1 font-body text-xs font-bold leading-none text-white" style={{ background: SCENE_PLOT_COLOURS[selPlot.status][0] }}>
                  {PLOT_STATUS_LABEL[selPlot.status]}
                </span>
              </div>
              <button type="button" aria-label="Next plot" onClick={() => step(1)} className="size-[38px] rounded-full border border-line bg-surface text-[22px] leading-none text-fg">
                ›
              </button>
              <button
                type="button"
                aria-label="Close plot details"
                onClick={() => select(null)}
                className="grid size-[38px] place-items-center rounded-[10px] border border-line bg-transparent text-fg"
              >
                ✕
              </button>
            </div>
            <div className="grid content-start gap-3.5 overflow-auto overscroll-contain px-4 pb-4 pt-3.5">
              <p className="text-[13.5px] text-muted">You&apos;re signed out, so only the plot number and status show here.</p>
              <ButtonLink href={loginHref} variant="gold" className="w-full">
                Sign in to view price, facing and documents
              </ButtonLink>
              {note && (
                <p role="status" className="rounded-[10px] bg-accent-soft px-3 py-2 text-[13px] text-fg">
                  {note}
                </p>
              )}
              <div className="grid gap-2 max-[759px]:grid-cols-2 [&>*]:w-full max-[759px]:[&>*]:whitespace-normal max-[759px]:[&>*]:px-2 max-[759px]:[&>*]:py-2.5 max-[759px]:[&>*]:text-center max-[759px]:[&>*]:text-[13px] max-[759px]:[&>*]:leading-[1.2]">
                <Link href={loginHref} className={buttonClass("ghost")}>
                  <span aria-hidden="true">🔒</span> Request hold
                </Link>
                <Link href={`/visit?project=${project.slug}&plot=${selPlot.no}`} className={buttonClass("primary")}>
                  Book a site visit
                </Link>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Plot ${selPlot.no} at ${project.name} (${PLOT_STATUS_LABEL[selPlot.status]}). Take a look: ${siteUrl}${base}/plot/${selPlot.no}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("ghost")}
                >
                  Share on WhatsApp
                </a>
                <Button variant="ghost" onClick={() => setNote("Brochure download is a placeholder on this demo site. The live site will download the PDF.")}>
                  Download brochure
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Street view */}
        {street && (
          <div data-ui role="dialog" aria-label={`Street view of ${project.name}`} className="absolute inset-0 z-20 cursor-auto bg-[#9cc6ef] [&>svg]:block [&>svg]:size-full">
            {streetArt}
            <div className="absolute inset-x-3 top-3 flex flex-wrap items-center gap-2">
              <button
                ref={backRef}
                type="button"
                className={buttonClass()}
                onClick={() => {
                  setStreet(false);
                  requestAnimationFrame(() => svBtnRef.current?.focus());
                }}
              >
                ← Back to aerial view
              </button>
            </div>
          </div>
        )}
      </div>
      <p id="px-help" className="sr-only">
        Drag or use the arrow keys to look around. Press Tab to move through the plots and Enter to open one.
      </p>
    </div>
  );
}
