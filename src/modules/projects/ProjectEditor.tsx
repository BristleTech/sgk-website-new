"use client";

/**
 * PROJECT EDITOR (/admin/projects/[id]?tab=), laid out like the design:
 * Basics (fields + map pin), Story (blocks), Amenities (amenities,
 * connectivity and nearby landmarks), Media (gallery), Plots (counts and a
 * link to the plot editor), Documents and SEO.
 * One project record is edited across the tabs: unsaved changes stay while
 * switching tabs, and every Save button saves the whole project.
 */
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { APPROVALS, PROJECT_STATUSES } from "@/lib/content/editor-options";
import type { Json } from "@/lib/content/shape";
import { useToast } from "@/modules/admin/Toast";
import type { GalleryItem, Project, StoryBlock } from "@/types/content";
import { PLOT_STATUS_LABEL, type PlotStatus } from "@/types/content";
import { deleteProject, saveProject } from "./actions";

export type EditorTab = "basics" | "story" | "amenities" | "media" | "plots" | "documents" | "seo";

type Saved = {
  slug: string;
  sortOrder: number;
  published: boolean;
  data: Project;
};

type Props = {
  id: string;
  tab: EditorTab;
  initial: Saved;
  canStudio: boolean;
  /** Pictures to choose from on the Media tab. */
  library: MediaLibrary;
  counts: Record<PlotStatus, number>;
  canEdit: boolean;
  canPlots: boolean;
};

const STATES = ["Karnataka", "Andhra Pradesh", "Tamil Nadu"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function ProjectEditor({ id, tab, initial, canStudio, library, counts, canEdit, canPlots }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = useState<Saved>(initial);
  const [base, setBase] = useState<Saved>(initial);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const ro = !canEdit;
  const p = state.data;
  const setP = (patch: Partial<Project>) => setState((s) => ({ ...s, data: { ...s.data, ...patch } }));

  // A save elsewhere (or another tab) refreshes the props: take them when nothing is unsaved.
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    if (JSON.stringify(state) === JSON.stringify(base)) {
      setState(initial);
      setBase(initial);
    } else {
      // Publish / Unpublish in the header saves on its own: keep it, not a stale copy.
      setState({ ...state, published: initial.published });
      setBase({ ...base, published: initial.published });
    }
  }

  function save(next: Saved = state, done?: string) {
    setErr("");
    start(async () => {
      const r = await saveProject(id, {
        ...next,
        data: next.data as unknown as Json,
      });
      if (!r.ok) return setErr(r.error);
      setState(next);
      setBase(next);
      toast.show(done ?? r.message);
      router.refresh();
    });
  }

  function remove() {
    const typed = window.prompt(`This deletes ${base.data.name} and all its plots. Type the project's name to confirm:`);
    if (typed === null) return;
    start(async () => {
      const r = await deleteProject(id, typed);
      if (r.ok) router.push("/admin/projects");
      else setErr(r.error);
    });
  }

  const dirty = JSON.stringify(state) !== JSON.stringify(base);
  const saveBtn = (label: string) =>
    ro ? null : (
      <button className="btn" type="submit" style={{ width: "max-content" }} disabled={pending}>
        {pending ? "Saving…" : label}
      </button>
    );
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    save();
  };
  const errLine = err ? (
    <p className="err" role="alert" style={{ gridColumn: "1/-1" }}>
      {err}
    </p>
  ) : null;

  let body: ReactNode = null;

  if (tab === "basics") {
    const text = (k: keyof Project, label: string, type = "text") => (
      <label className="field" htmlFor={`pf_${k}`} key={k}>
        {label}
        <input
          id={`pf_${k}`}
          type={type}
          disabled={ro}
          {...(type === "number" ? { step: "any", min: 0, inputMode: "decimal" as const } : {})}
          value={String(p[k] ?? "")}
          onChange={(e) =>
            setP({
              [k]: type === "number" ? Number(e.target.value) : e.target.value,
            } as Partial<Project>)
          }
        />
      </label>
    );
    const select = (k: keyof Project, label: string, options: readonly string[]) => {
      const cur = String(p[k] ?? "");
      const opts = options.includes(cur) || !cur ? options : [cur, ...options];
      return (
        <label className="field" htmlFor={`pf_${k}`} key={k}>
          {label}
          <select id={`pf_${k}`} disabled={ro} value={cur} onChange={(e) => setP({ [k]: e.target.value } as Partial<Project>)}>
            {!cur && <option value="">Choose</option>}
            {opts.map((o) => (
              <option key={o} value={o}>
                {cap(o)}
              </option>
            ))}
          </select>
        </label>
      );
    };
    body = (
      <form className="card pe-form" onSubmit={onSubmit}>
        {text("name", "Name")}
        <label className="field" htmlFor="pf_slug">
          Slug
          <input id="pf_slug" disabled={ro} value={state.slug} onChange={(e) => setState((s) => ({ ...s, slug: e.target.value.toLowerCase() }))} />
        </label>
        {select("status", "Status", PROJECT_STATUSES)}
        {text("location", "Location line")}
        {text("city", "City")}
        {text("district", "District")}
        {select("state", "State", STATES)}
        {text("pincode", "Pincode")}
        {text("acres", "Acres", "number")}
        {select("approval", "Approval type", APPROVALS)}
        {text("approvalNo", "Approval no.")}
        {text("rera", "RERA no.")}
        {text("launch", "Launch", "month")}
        {text("possession", "Possession", "month")}
        <label className="field" htmlFor="pf_sortOrder">
          Sort order
          <input
            id="pf_sortOrder"
            type="number"
            min={0}
            disabled={ro}
            value={state.sortOrder}
            onChange={(e) => setState((s) => ({ ...s, sortOrder: Number(e.target.value) }))}
          />
        </label>
        {text("tagline", "Tagline")}
        <label className="field" htmlFor="pf_website" style={{ gridColumn: "1/-1" }}>
          Project website link
          <input
            id="pf_website"
            type="url"
            inputMode="url"
            placeholder="https://your-project-site.vercel.app/"
            disabled={ro}
            value={p.website ?? ""}
            onChange={(e) => setP({ website: e.target.value.trim() })}
          />
          <span className="meta">
            Paste the project&apos;s own website. The &quot;Visit website&quot; button on its page opens this link. Leave it empty to show
            &quot;Website coming soon&quot;.
          </span>
        </label>
        <label className="chk" style={{ alignSelf: "end" }}>
          <input type="checkbox" disabled={ro} checked={p.isFeatured} onChange={(e) => setP({ isFeatured: e.target.checked })} /> Featured on home
        </label>
        <div className="pe-map">
          <div className="sheet-h">
            <b>Map pin</b>
            <span className="meta num">
              lat{" "}
              <input
                className="mini-in"
                type="number"
                step="0.001"
                aria-label="Latitude"
                disabled={ro}
                value={p.lat}
                onChange={(e) => setP({ lat: Number(e.target.value) })}
              />{" "}
              lng{" "}
              <input
                className="mini-in"
                type="number"
                step="0.001"
                aria-label="Longitude"
                disabled={ro}
                value={p.lng}
                onChange={(e) => setP({ lng: Number(e.target.value) })}
              />
            </span>
          </div>
          <PinMap lat={p.lat} lng={p.lng} ro={ro} onPick={(lat, lng) => setP({ lat, lng })} />
          <p className="meta">
            The pin sets lat and lng, used by the projects map and distance calculations.
            {p.rera ? "" : " RERA no. is empty, so the website hides that field."}
          </p>
        </div>
        {errLine}
        {saveBtn("Save basics")}
      </form>
    );
  } else if (tab === "story") {
    body = <StoryTab blocks={p.storyBlocks} ro={ro} onChange={(storyBlocks) => setP({ storyBlocks })} onSave={() => save()} pending={pending} err={errLine} />;
  } else if (tab === "amenities") {
    body = (
      <>
        <div className="two">
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>Amenities</h3>
            <p className="meta">Name and distance in km (0 = inside the layout).</p>
            {p.amenities.map(([name, km], i) => (
              <div className="arow" key={i}>
                <input
                  aria-label="Name"
                  disabled={ro}
                  value={name}
                  onChange={(e) =>
                    setP({
                      amenities: p.amenities.map((a, j) => (j === i ? [e.target.value, a[1]] : a)),
                    })
                  }
                />
                <input
                  aria-label="Km"
                  type="number"
                  step="any"
                  min={0}
                  disabled={ro}
                  value={km}
                  onChange={(e) =>
                    setP({
                      amenities: p.amenities.map((a, j) => (j === i ? [a[0], Number(e.target.value)] : a)),
                    })
                  }
                />
                {!ro && (
                  <button type="button" className="icon-btn" aria-label="Delete row" onClick={() => setP({ amenities: p.amenities.filter((_, j) => j !== i) })}>
                    ✕
                  </button>
                )}
              </div>
            ))}
            {!ro && (
              <button type="button" className="btn ghost sm" style={{ width: "max-content" }} onClick={() => setP({ amenities: [...p.amenities, ["", 0]] })}>
                Add amenity
              </button>
            )}
          </div>
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>Connectivity</h3>
            <p className="meta">Place, km and compass bearing for the distance rings.</p>
            {p.connectivity.map((c, i) => {
              const upd = (patch: Partial<typeof c>) =>
                setP({
                  connectivity: p.connectivity.map((x, j) => (j === i ? { ...x, ...patch } : x)),
                });
              return (
                <div
                  className="arow"
                  key={i}
                  style={{
                    gridTemplateColumns: "minmax(0,1fr) 64px 64px auto",
                  }}
                >
                  <input aria-label="Place" disabled={ro} value={c.place} onChange={(e) => upd({ place: e.target.value })} />
                  <input aria-label="Km" type="number" step="any" min={0} disabled={ro} value={c.km} onChange={(e) => upd({ km: Number(e.target.value) })} />
                  <input
                    aria-label="Bearing in degrees"
                    type="number"
                    min={0}
                    max={359}
                    disabled={ro}
                    value={c.bearing}
                    onChange={(e) => upd({ bearing: Number(e.target.value) })}
                  />
                  {!ro && (
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Delete row"
                      onClick={() =>
                        setP({
                          connectivity: p.connectivity.filter((_, j) => j !== i),
                        })
                      }
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
            {!ro && (
              <button
                type="button"
                className="btn ghost sm"
                style={{ width: "max-content" }}
                onClick={() =>
                  setP({
                    connectivity: [...p.connectivity, { place: "", km: 0, bearing: 0 }],
                  })
                }
              >
                Add place
              </button>
            )}
          </div>
        </div>
        <div className="card" style={{ display: "grid", gap: 8 }}>
          <h3>Landmark pins on the layout</h3>
          <p className="meta">
            The pins on the website&apos;s layout picture (entrance, park, nearby school, temple…) are placed by dragging them in the 3D studio.
          </p>
          {canStudio && (
            <Link className="btn ghost sm" style={{ width: "max-content" }} href={`/admin/projects/${id}/3d`}>
              Open the 3D studio
            </Link>
          )}
        </div>
        {err && <p className="err">{err}</p>}
        {!ro && (
          <button className="btn" style={{ width: "max-content" }} disabled={pending} onClick={() => save()}>
            {pending ? "Saving…" : "Save amenities and connectivity"}
          </button>
        )}
      </>
    );
  } else if (tab === "media") {
    body = (
      <MediaTab
        gallery={p.gallery}
        saved={base.data.gallery}
        library={library}
        ro={ro}
        onChange={(gallery) => setP({ gallery })}
        onSave={() => save(state, "Gallery saved. The project page shows it now.")}
        pending={pending}
        err={err}
      />
    );
  } else if (tab === "plots") {
    body = (
      <div className="card" style={{ display: "grid", gap: 12 }}>
        <div className="legend">
          {(Object.keys(PLOT_STATUS_LABEL) as PlotStatus[]).map((k) => (
            <span key={k}>
              <span className={`dot s-${k}`} /> {PLOT_STATUS_LABEL[k]} <b className="num">{counts[k]}</b>
            </span>
          ))}
        </div>
        <div className="tbar">
          {canPlots && (
            <Link className="btn sm" href={`/admin/projects/${id}/plots`}>
              Open plot editor
            </Link>
          )}
          {canPlots && (
            <Link className="btn ghost sm" href={`/admin/projects/${id}/plots?view=pricing`}>
              Pricing table
            </Link>
          )}
        </div>
      </div>
    );
  } else if (tab === "documents") {
    body = <DocumentsTab docs={p.documents} ro={ro} onChange={(documents) => setP({ documents })} onSave={() => save()} pending={pending} err={err} />;
  } else if (tab === "seo") {
    const seo = p.seo ?? { title: "", description: "" };
    body = (
      <form className="card" style={{ display: "grid", gap: 12 }} onSubmit={onSubmit}>
        <label className="field" htmlFor="seoT">
          <span>
            Meta title <span className="meta">{seo.title.length}/60</span>
          </span>
          <input id="seoT" disabled={ro} value={seo.title} placeholder={p.name} onChange={(e) => setP({ seo: { ...seo, title: e.target.value } })} />
        </label>
        <label className="field" htmlFor="seoD">
          <span>
            Meta description <span className="meta">{seo.description.length}/160</span>
          </span>
          <textarea
            id="seoD"
            rows={3}
            disabled={ro}
            value={seo.description}
            placeholder={p.tagline}
            onChange={(e) => setP({ seo: { ...seo, description: e.target.value } })}
          />
        </label>
        <div className="snip">
          <span className="u">shrigurukeshavprojects.com › projects › {state.slug}</span>
          <span className="t">{seo.title || p.name || "Untitled"}</span>
          <span className="d">{seo.description || p.tagline || "No description yet."}</span>
        </div>
        <p className="meta">Empty fields fall back to the project&apos;s name and tagline.</p>
        {errLine}
        {saveBtn("Save SEO")}
      </form>
    );
  }

  return (
    <>
      {body}
      {!ro && (
        <div className="tbar" style={{ justifyContent: "space-between" }}>
          <span className="meta">{dirty ? "You have unsaved changes." : ""}</span>
          <span className="tbar">
            {dirty && (
              <button type="button" className="btn ghost sm" disabled={pending} onClick={() => setState(base)}>
                Undo changes
              </button>
            )}
            <button
              type="button"
              className="btn ghost sm"
              disabled={pending}
              onClick={remove}
              style={{ color: "var(--st-sold)", borderColor: "var(--st-sold)" }}
            >
              Delete project
            </button>
          </span>
        </div>
      )}
      {toast.node}
    </>
  );
}

/* ---------- Map pin (design: pinMap) ---------- */

const MAPB = { lng0: 77.3, lng1: 79.6, lat0: 12.6, lat1: 13.8, w: 460, h: 240 };
const toMap = (lat: number, lng: number) => ({
  x: ((lng - MAPB.lng0) / (MAPB.lng1 - MAPB.lng0)) * MAPB.w,
  y: ((MAPB.lat1 - lat) / (MAPB.lat1 - MAPB.lat0)) * MAPB.h,
});
const fromMap = (x: number, y: number) => ({
  lng: +(MAPB.lng0 + (x / MAPB.w) * (MAPB.lng1 - MAPB.lng0)).toFixed(3),
  lat: +(MAPB.lat1 - (y / MAPB.h) * (MAPB.lat1 - MAPB.lat0)).toFixed(3),
});
const TOWNS: [string, number, number][] = [
  ["Bengaluru", 12.97, 77.59],
  ["Hoskote", 13.07, 77.8],
  ["Malur", 13.0, 77.94],
  ["Kolar", 13.14, 78.13],
  ["Chittoor", 13.22, 79.1],
  ["Tirupati", 13.63, 79.42],
  ["Vellore", 12.92, 79.13],
];

function PinMap({ lat, lng, ro, onPick }: { lat: number; lng: number; ro: boolean; onPick: (lat: number, lng: number) => void }) {
  const pin = lat || lng ? toMap(lat, lng) : null;
  const inside = pin && pin.x >= 0 && pin.x <= MAPB.w && pin.y >= 0 && pin.y <= MAPB.h;
  function pick(e: React.PointerEvent<SVGSVGElement>) {
    if (ro) return;
    const r = e.currentTarget.getBoundingClientRect();
    const { lat: a, lng: b } = fromMap(((e.clientX - r.left) / r.width) * MAPB.w, ((e.clientY - r.top) / r.height) * MAPB.h);
    onPick(a, b);
  }
  return (
    <svg
      className={`pinmap${ro ? "" : " edit"}`}
      viewBox={`0 0 ${MAPB.w} ${MAPB.h}`}
      role="img"
      aria-label={`Location map.${ro ? "" : " Click to place the pin."}`}
      onPointerDown={pick}
      onPointerMove={(e) => e.buttons === 1 && pick(e)}
    >
      <rect width={MAPB.w} height={MAPB.h} fill="var(--lx-ground)" />
      <path d="M0 150 C120 120 220 170 460 110" stroke="var(--lx-road)" strokeWidth="5" fill="none" />
      <path d="M60 0 C90 90 140 160 150 240" stroke="var(--lx-road)" strokeWidth="3" fill="none" />
      {TOWNS.map(([n, a, b]) => {
        const t = toMap(a, b);
        return (
          <g key={n}>
            <circle cx={t.x} cy={t.y} r="3" fill="var(--muted)" />
            <text x={t.x + 5} y={t.y - 4} fontSize="10" fill="var(--muted)">
              {n}
            </text>
          </g>
        );
      })}
      {inside && (
        <g transform={`translate(${pin.x} ${pin.y})`}>
          <path d="M0 0 C-9 -12 -9 -24 0 -26 C9 -24 9 -12 0 0Z" fill="var(--st-sold)" stroke="#fff" strokeWidth="1.5" />
          <circle cy="-17" r="3.5" fill="#fff" />
        </g>
      )}
      {pin && !inside && (
        <text x={MAPB.w / 2} y={MAPB.h - 10} textAnchor="middle" fontSize="11" fill="var(--muted)">
          The pin is outside this map ({lat}, {lng}).
        </text>
      )}
    </svg>
  );
}

/* ---------- Story ---------- */

const NEW_BLOCK: Record<StoryBlock["type"], StoryBlock> = {
  text: { type: "text", title: "", body: "" },
  image: { type: "image", caption: "", src: "" },
  quote: { type: "quote", text: "", by: "" },
  stats: { type: "stats", items: [] },
  list: { type: "list", title: "", items: [] },
};

/** A textarea of lines that keeps the typing as is and hands back the parsed lines. */
function LinesField({ id, label, lines, ro, onChange }: { id: string; label: string; lines: string[]; ro: boolean; onChange: (lines: string[]) => void }) {
  const joined = lines.join("\n");
  const [text, setText] = useState(joined);
  const [seen, setSeen] = useState(joined);
  // Lines changed from outside (undo, another tab): show them, keeping the typing otherwise.
  if (seen !== joined) {
    setSeen(joined);
    if (
      text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .join("\n") !== joined
    )
      setText(joined);
  }
  return (
    <label className="field" htmlFor={id}>
      {label}
      <textarea
        id={id}
        rows={3}
        disabled={ro}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
          );
        }}
      />
    </label>
  );
}

function StoryTab({
  blocks,
  ro,
  onChange,
  onSave,
  pending,
  err,
}: {
  blocks: StoryBlock[];
  ro: boolean;
  onChange: (b: StoryBlock[]) => void;
  onSave: () => void;
  pending: boolean;
  err: ReactNode;
}) {
  const [type, setType] = useState<StoryBlock["type"]>("text");
  const set = (i: number, b: StoryBlock) => onChange(blocks.map((x, j) => (j === i ? b : x)));
  const move = (i: number, d: number) => {
    const next = [...blocks];
    [next[i], next[i + d]] = [next[i + d]!, next[i]!];
    onChange(next);
  };
  const field = (i: number, k: string, label: string, value: string, on: (v: string) => void, area = false) => (
    <label className="field" htmlFor={`sb_${i}_${k}`}>
      {label}
      {area ? (
        <textarea id={`sb_${i}_${k}`} rows={3} disabled={ro} value={value} onChange={(e) => on(e.target.value)} />
      ) : (
        <input id={`sb_${i}_${k}`} disabled={ro} value={value} onChange={(e) => on(e.target.value)} />
      )}
    </label>
  );
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {blocks.map((b, i) => (
        <div className="card blk" key={i}>
          <div className="sheet-h">
            <b>{cap(b.type)} block</b>
            {!ro && (
              <span className="tbar">
                <button type="button" className="icon-btn" aria-label="Move up" disabled={!i} onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button type="button" className="icon-btn" aria-label="Move down" disabled={i === blocks.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </button>
                <button type="button" className="icon-btn" aria-label="Delete block" onClick={() => onChange(blocks.filter((_, j) => j !== i))}>
                  ✕
                </button>
              </span>
            )}
          </div>
          {b.type === "text" && (
            <>
              {field(i, "title", "Title", b.title, (title) => set(i, { ...b, title }))}
              {field(i, "body", "Text", b.body, (body) => set(i, { ...b, body }), true)}
            </>
          )}
          {b.type === "quote" && (
            <>
              {field(i, "text", "Quote", b.text, (text) => set(i, { ...b, text }), true)}
              {field(i, "by", "By", b.by, (by) => set(i, { ...b, by }))}
            </>
          )}
          {b.type === "stats" && (
            <LinesField
              id={`sb_${i}_items`}
              label="Stats, one per line as value | label"
              ro={ro}
              lines={b.items.map((s) => s.join(" | "))}
              onChange={(lines) =>
                set(i, {
                  ...b,
                  items: lines.map((l) => {
                    const [v = "", ...rest] = l.split("|");
                    return [v.trim(), rest.join("|").trim()] as [string, string];
                  }),
                })
              }
            />
          )}
          {b.type === "list" && (
            <>
              {field(i, "title", "Title", b.title, (title) => set(i, { ...b, title }))}
              <LinesField id={`sb_${i}_items`} label="Items, one per line" ro={ro} lines={b.items} onChange={(items) => set(i, { ...b, items })} />
            </>
          )}
          {b.type === "image" && (
            <>
              {field(i, "caption", "Image caption", b.caption, (caption) => set(i, { ...b, caption }))}
              {field(i, "src", "Image path, e.g. /img/clubhouse.jpg", b.src, (src) => set(i, { ...b, src }))}
            </>
          )}
        </div>
      ))}
      {!blocks.length && <p className="meta">No story blocks yet.</p>}
      {err}
      {!ro && (
        <div className="card frow">
          <label className="field" htmlFor="sbType">
            Add a block
            <select id="sbType" value={type} onChange={(e) => setType(e.target.value as StoryBlock["type"])}>
              {(Object.keys(NEW_BLOCK) as StoryBlock["type"][]).map((t) => (
                <option key={t} value={t}>
                  {cap(t)}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn ghost sm" onClick={() => onChange([...blocks, structuredClone(NEW_BLOCK[type])])}>
            Add block
          </button>
          <button type="button" className="btn sm" disabled={pending} onClick={onSave}>
            {pending ? "Saving…" : "Save story"}
          </button>
        </div>
      )}
      <p className="meta">Saved on the project. The website shows the blocks in this order.</p>
    </div>
  );
}

/* ---------- Media (gallery) ---------- */

const GALLERY_TYPES: [GalleryItem["type"], string][] = [
  ["image", "Photo"],
  ["youtube", "YouTube video"],
  ["pano", "360° photo"],
];
const TYPE_LABEL: Record<GalleryItem["type"], string> = {
  image: "Photo",
  youtube: "YouTube",
  pano: "360°",
};

/** The 11-character video id from any usual YouTube link, or null. */
function youtubeId(link: string): string | null {
  const m = link.trim().match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&#/].*)?$/);
  return m ? m[1]! : null;
}

export type MediaLibrary = { uploads: string[]; site: string[] };

function MediaTab({
  gallery,
  saved,
  library,
  ro,
  onChange,
  onSave,
  pending,
  err,
}: {
  gallery: GalleryItem[];
  saved: GalleryItem[];
  library: MediaLibrary;
  ro: boolean;
  onChange: (g: GalleryItem[]) => void;
  onSave: () => void;
  pending: boolean;
  err: string;
}) {
  const [type, setType] = useState<GalleryItem["type"]>("image");
  const [caption, setCaption] = useState("");
  const [src, setSrc] = useState("");
  const [link, setLink] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [browse, setBrowse] = useState(false);
  const [uploads, setUploads] = useState(library.uploads);
  const dirty = JSON.stringify(gallery) !== JSON.stringify(saved);
  const vid = type === "youtube" ? youtubeId(link) : null;
  const preview = type === "youtube" ? (vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : "") : src;

  async function upload(file: File) {
    setMsg("");
    if (file.size > 8 * 1024 * 1024) return setMsg("That picture is too big. Use one under 8 MB.");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const r = (await (await fetch("/admin/upload", { method: "POST", body })).json()) as { ok: boolean; src?: string; error?: string };
      if (!r.ok || !r.src) return setMsg(r.error ?? "The upload didn't work. Try again.");
      setSrc(r.src);
      setUploads((u) => [r.src!, ...u]);
      if (!caption)
        setCaption(
          file.name
            .replace(/\.[a-z0-9]+$/i, "")
            .replace(/[-_]+/g, " ")
            .slice(0, 80),
        );
    } catch {
      setMsg("The upload didn't work. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function add() {
    const c = caption.trim();
    if (!c) return setMsg("Write a caption first.");
    let item: GalleryItem;
    if (type === "youtube") {
      if (!vid) return setMsg("Paste a YouTube link, for example https://youtu.be/…");
      item = {
        type,
        caption: c,
        src: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        url: `https://www.youtube.com/watch?v=${vid}`,
      };
    } else {
      if (!src) return setMsg("Upload a picture or choose one first.");
      item = { type, caption: c, src };
    }
    onChange([...gallery, item]);
    setCaption("");
    setSrc("");
    setLink("");
    setBrowse(false);
    setMsg("Added at the end. Press Save gallery to put it on the website.");
  }

  const move = (i: number, d: -1 | 1) => {
    const g = [...gallery];
    [g[i], g[i + d]] = [g[i + d]!, g[i]!];
    onChange(g);
  };

  return (
    <div className="ped">
      <div style={{ display: "grid", gap: 16, alignContent: "start", minWidth: 0 }}>
        <div className="card" style={{ display: "grid", gap: 12 }}>
          <div className="sheet-h">
            <h3>Gallery</h3>
            <span className="meta">
              {gallery.length} item{gallery.length === 1 ? "" : "s"} · in this order on the project page
            </span>
          </div>
          {gallery.length ? (
            <ul className="mg-grid">
              {gallery.map((g, i) => (
                <li key={`${i}:${g.src}`} className="mg-tile">
                  <div className="mg-img">
                    <Image src={g.src} alt="" fill sizes="240px" unoptimized />
                    <span className="mg-badge">{TYPE_LABEL[g.type]}</span>
                    {g.type === "youtube" && (
                      <span className="mg-play" aria-hidden="true">
                        ▶
                      </span>
                    )}
                  </div>
                  <label className="sr-only" htmlFor={`gc${i}`}>
                    Caption of item {i + 1}
                  </label>
                  <input
                    id={`gc${i}`}
                    className="mg-cap"
                    value={g.caption}
                    disabled={ro}
                    maxLength={120}
                    onChange={(e) => onChange(gallery.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
                  />
                  {!ro && (
                    <div className="mg-acts">
                      <button type="button" className="icon-btn" aria-label={`Move item ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, -1)}>
                        ←
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move item ${i + 1} later`}
                        disabled={i === gallery.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        →
                      </button>
                      <button type="button" className="pe-del" onClick={() => onChange(gallery.filter((_, j) => j !== i))}>
                        Remove
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="meta">No photos or videos yet. Add the first one on the right.</p>
          )}
        </div>
      </div>

      {!ro && (
        <aside className="ped-side">
          <div className="card pform">
            <h3>Add to the gallery</h3>
            <div className="seg" role="group" aria-label="What are you adding?">
              {GALLERY_TYPES.map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  className={type === v ? "on" : undefined}
                  aria-pressed={type === v}
                  onClick={() => {
                    setType(v);
                    setMsg("");
                  }}
                >
                  {l}
                </button>
              ))}
            </div>

            {type === "youtube" ? (
              <label className="field" htmlFor="gLink">
                YouTube link
                <input id="gLink" value={link} placeholder="https://youtu.be/…" onChange={(e) => setLink(e.target.value)} />
              </label>
            ) : (
              <div className="pe-sec">
                <b>{type === "pano" ? "The wide 360° picture" : "The picture"}</b>
                <label className={`btn ghost sm mg-up${busy ? " busy" : ""}`}>
                  {busy ? "Uploading…" : src ? "Upload a different picture" : "Upload from this computer"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={busy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void upload(f);
                    }}
                  />
                </label>
                <span className="meta">JPG, PNG or WebP, up to 8 MB.</span>
                <button type="button" className="btn ghost sm" style={{ width: "max-content" }} onClick={() => setBrowse((b) => !b)} aria-expanded={browse}>
                  {browse ? "Hide pictures" : "Or choose one already uploaded"}
                </button>
                {browse && (
                  <div className="mg-pick" role="group" aria-label="Pictures already on the website">
                    {[...uploads, ...library.site].map((p) => (
                      <button key={p} type="button" className={src === p ? "on" : undefined} aria-pressed={src === p} title={p} onClick={() => setSrc(p)}>
                        <Image src={p} alt="" fill sizes="90px" unoptimized />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {preview && (
              <div className="mg-img mg-prev">
                <Image src={preview} alt="Preview" fill sizes="300px" unoptimized />
              </div>
            )}

            <label className="field" htmlFor="gCap">
              Caption
              <input id="gCap" value={caption} maxLength={120} placeholder="For example Clubhouse at dusk" onChange={(e) => setCaption(e.target.value)} />
            </label>
            <button type="button" className="btn" disabled={busy} onClick={add}>
              Add to gallery
            </button>
            {msg && (
              <p className="meta" role="status">
                {msg}
              </p>
            )}
          </div>

          <div className={`card ss-save${dirty ? " dirty" : ""}`}>
            <span className="meta" role="status">
              {dirty ? "You have changes that aren't on the website yet." : "Saved. This is what the website shows."}
            </span>
            {err && <p className="err">{err}</p>}
            <div className="tbar">
              <button
                type="button"
                className="btn"
                disabled={!dirty || pending}
                onClick={() => {
                  setMsg("");
                  onSave();
                }}
              >
                {pending ? "Saving…" : "Save gallery"}
              </button>
              {dirty && (
                <button type="button" className="btn ghost sm" disabled={pending} onClick={() => onChange(saved)}>
                  Discard changes
                </button>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

/* ---------- Documents ---------- */

function DocumentsTab({
  docs,
  ro,
  onChange,
  onSave,
  pending,
  err,
}: {
  docs: string[];
  ro: boolean;
  onChange: (d: string[]) => void;
  onSave: () => void;
  pending: boolean;
  err: string;
}) {
  const [name, setName] = useState("");
  return (
    <div className="card" style={{ display: "grid", gap: 10 }}>
      <h3>Documents vault</h3>
      <div className="alist">
        {docs.map((d, i) => (
          <div key={i}>
            <span>{d}</span>
            {!ro && (
              <button type="button" className="btn ghost sm" onClick={() => onChange(docs.filter((_, j) => j !== i))}>
                Remove
              </button>
            )}
          </div>
        ))}
        {!docs.length && <p className="meta">No documents yet.</p>}
      </div>
      {!ro && (
        <div className="frow">
          <label className="field" htmlFor="dName">
            Document name
            <input id="dName" value={name} placeholder="For example Encumbrance certificate" onChange={(e) => setName(e.target.value)} />
          </label>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              if (name.trim()) onChange([...docs, name.trim()]);
              setName("");
            }}
          >
            Add
          </button>
          <button type="button" className="btn sm" disabled={pending} onClick={onSave}>
            {pending ? "Saving…" : "Save documents"}
          </button>
        </div>
      )}
      <p className="meta">
        The website lists these names on the project&apos;s documents section. File uploads, visibility and view counts come in a later update.
      </p>
      {err && <p className="err">{err}</p>}
    </div>
  );
}
