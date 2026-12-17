"use client";

/**
 * EDITOR FOR ONE CONTENT KEY (Settings, Content, Careers, Area rates,
 * Calculators), laid out like the design:
 *   a list (FAQ, openings, area rates ...)  a table with Edit, ↑ and ✕, a
 *       search box, CSV and New. Edit and New open a dialog with the item's
 *       fields. Each change saves straight away, like the design.
 *   a group of fields (contact details, home page ...)  a form card with Save.
 * "Restore sample" removes the saved version. Read-only for roles below edit.
 */
import { useState, useTransition } from "react";
import type { ContentRules } from "@/lib/content/editor-options";
import { blankFrom, isObject, itemTemplates, labelFor, templateForItem, type Json, type JsonObject } from "@/lib/content/shape";
import { downloadCsv } from "@/modules/admin/csv";
import { Sheet } from "@/modules/admin/Sheet";
import { useToast } from "@/modules/admin/Toast";
import { findPincode, resetContent, saveContent } from "./actions";
import { ShapeEditor } from "./ShapeEditor";
import { SocialLinksEditor } from "./SocialLinksEditor";
import type { SocialLink } from "@/types/content";

type Props = { contentKey: string; label: string; value: Json; template: Json; rules: ContentRules; readOnly: boolean; saved: boolean };

const short = (s: string) => (s.length > 90 ? `${s.slice(0, 88)}…` : s);
const cellText = (v: Json | undefined): string =>
  v === undefined || v === null
    ? ""
    : typeof v === "boolean"
      ? v
        ? "Yes"
        : "No"
      : Array.isArray(v)
        ? v.every((x) => typeof x !== "object")
          ? v.join(" · ")
          : `${v.length} items`
        : isObject(v)
          ? Object.values(v).filter((x) => typeof x === "string" || typeof x === "number").slice(0, 2).join(" · ")
          : String(v);

export function ContentKeyEditor({ contentKey, label, value: initial, template, rules, readOnly, saved }: Props) {
  const toast = useToast();
  const [value, setValue] = useState<Json>(initial);
  const [isSaved, setIsSaved] = useState(saved);
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");

  /** Saves `next`; on success it becomes the value shown. */
  function save(next: Json, done: string, after?: () => void) {
    setErr("");
    start(async () => {
      const r = await saveContent(contentKey, next);
      if (!r.ok) {
        setErr(r.error);
        toast.show(r.error);
        return;
      }
      setValue(next);
      setIsSaved(true);
      toast.show(done);
      after?.();
    });
  }

  function reset() {
    if (!window.confirm("Remove your saved version and show the sample content again?")) return;
    start(async () => {
      const r = await resetContent(contentKey);
      toast.show(r.ok ? r.message : r.error);
      if (r.ok) {
        setValue(template);
        setIsSaved(false);
      }
    });
  }

  const restore =
    !readOnly && isSaved ? (
      <button type="button" className="btn ghost sm" disabled={pending} onClick={reset}>
        Restore sample
      </button>
    ) : null;

  return (
    <>
      {Array.isArray(value) && Array.isArray(template) && !isTupleList(template) ? (
        <ListEditor contentKey={contentKey} label={label} items={value} template={template} rules={rules} readOnly={readOnly} pending={pending} err={err} save={save} extra={restore} />
      ) : (
        <GroupEditor contentKey={contentKey} label={label} value={value} template={template} rules={rules} readOnly={readOnly} pending={pending} err={err} save={save} extra={restore} />
      )}
      {toast.node}
    </>
  );
}

/** The pincode of an area-rate item, or "". */
const pinOf = (item: Json): string => (isObject(item) ? String(item.pincode ?? "").trim() : "");

/** Lists of plain values ("partner logos": names) are easier as one form. */
const isTupleList = (t: Json[]) => t.every((x) => typeof x !== "object" || x === null);

/* ---------- A group of fields ---------- */

function GroupEditor({
  contentKey,
  label,
  value,
  template,
  rules,
  readOnly,
  pending,
  err,
  save,
  extra,
}: {
  contentKey: string;
  label: string;
  value: Json;
  template: Json;
  rules: ContentRules;
  readOnly: boolean;
  pending: boolean;
  err: string;
  save: (next: Json, done: string) => void;
  extra: React.ReactNode;
}) {
  const [draft, setDraft] = useState<Json>(value);
  // Settings > Contact and menus: social links get their own editor, above the rest.
  const social = contentKey === "site" && isObject(draft) && Array.isArray(draft.social) ? (draft.social as unknown as SocialLink[]) : null;
  const [base, setBase] = useState<Json>(value);
  if (base !== value) {
    setBase(value);
    setDraft(value);
  }
  const dirty = JSON.stringify(draft) !== JSON.stringify(value);
  return (
    <form
      className="card"
      style={{ display: "grid", gap: 12 }}
      onSubmit={(e) => {
        e.preventDefault();
        save(draft, "Saved. The website shows the change now.");
      }}
    >
      <div className="sheet-h">
        <h3>{label}</h3>
        <span className="tbar">{extra}</span>
      </div>
      {social && isObject(draft) && <SocialLinksEditor value={social} readOnly={readOnly} onChange={(s) => setDraft({ ...draft, social: s as unknown as Json })} />}
      <ShapeEditor value={draft} template={template} onChange={setDraft} options={{ readOnly, ...rules, hidden: social ? ["social"] : [] }} />
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      {!readOnly && (
        <div className={`tbar save-bar${dirty ? " dirty" : ""}`}>
          <button className="btn" type="submit" disabled={pending || !dirty} style={{ width: "max-content" }}>
            {pending ? "Saving…" : `Save ${label.toLowerCase()}`}
          </button>
          {dirty && (
            <button type="button" className="btn ghost sm" disabled={pending} onClick={() => setDraft(value)}>
              Undo changes
            </button>
          )}
          {dirty && <span className="meta">Unsaved changes</span>}
        </div>
      )}
    </form>
  );
}

/* ---------- A list: table + dialog ---------- */

function ListEditor({
  contentKey,
  label,
  items,
  template,
  rules,
  readOnly,
  pending,
  err,
  save,
  extra,
}: {
  contentKey: string;
  label: string;
  items: Json[];
  template: Json[];
  rules: ContentRules;
  readOnly: boolean;
  pending: boolean;
  err: string;
  save: (next: Json, done: string, after?: () => void) => void;
  extra: React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<{ i: number | null; item: Json } | null>(null);
  const { field: variant, byVariant } = itemTemplates(template);
  const variants = [...byVariant.keys()].filter(Boolean);
  const [newType, setNewType] = useState(variants[0] ?? "");
  const fixed = !!rules.fixedLength;

  // Columns: the first four plain fields of the item template (as the design shows).
  const first = isObject(template[0]) ? (template[0] as JsonObject) : null;
  const cols = first
    ? Object.entries(variant ? { [variant]: "", ...first } : first)
        .filter(([, v]) => typeof v !== "object" || (Array.isArray(v) && v.every((x) => typeof x !== "object")))
        .filter(([k, v]) => typeof v !== "string" || !/^(src|url|video|image|photo|poster|href)$/i.test(k))
        .slice(0, 4)
        .map(([k]) => k)
    : [];
  const term = q.trim().toLowerCase();
  const rows = items.map((o, i) => [o, i] as const).filter(([o]) => !term || JSON.stringify(o).toLowerCase().includes(term));

  function csv() {
    const keys = first ? Object.keys(first) : ["value"];
    downloadCsv(label.toLowerCase().replace(/\W+/g, "-"), [
      keys.map(labelFor),
      ...items.map((o) => (isObject(o) ? keys.map((k) => cellText(o[k])) : [cellText(o)])),
    ]);
  }

  function openNew() {
    const t = variant ? byVariant.get(newType) : templateForItem(template, template[0]!);
    if (t === undefined) return;
    const item = blankFrom(t);
    if (variant && isObject(item)) item[variant] = newType;
    setEdit({ i: null, item });
  }

  const itemTemplate = (item: Json) => templateForItem(template, item) ?? template[0]!;

  return (
    <>
      <div className="frow">
        <label className="field" htmlFor="ctQ">
          Search
          <input id="ctQ" value={q} placeholder="Search this list" onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <div className="card" style={{ display: "grid", gap: 10 }}>
        <div className="sheet-h">
          <h3>{label}</h3>
          <span className="tbar">
            {extra}
            <button type="button" className="btn ghost sm" onClick={csv}>
              CSV
            </button>
            {!readOnly && !fixed && variants.length > 1 && (
              <select aria-label="Type of the new item" value={newType} onChange={(e) => setNewType(e.target.value)} className="mini-in" style={{ width: "auto" }}>
                {variants.map((v) => (
                  <option key={v} value={v}>
                    {labelFor(v)}
                  </option>
                ))}
              </select>
            )}
            {!readOnly && !fixed && (
              <button type="button" className="btn sm" onClick={openNew}>
                New
              </button>
            )}
          </span>
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                {cols.length ? cols.map((c) => <th key={c}>{labelFor(c)}</th>) : <th>Value</th>}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map(([o, i]) => (
                <tr key={i}>
                  <td className="num">{i + 1}</td>
                  {cols.length ? (
                    cols.map((c) => <td key={c}>{short(cellText(isObject(o) ? o[c] : undefined))}</td>)
                  ) : (
                    <td>{short(cellText(o))}</td>
                  )}
                  <td>
                    <span className="tbar" style={{ justifyContent: "flex-end", flexWrap: "nowrap" }}>
                      <button type="button" className="btn ghost sm" onClick={() => setEdit({ i, item: o })}>
                        {readOnly ? "View" : "Edit"}
                      </button>
                      {!readOnly && (
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Move up"
                          disabled={!i || pending}
                          onClick={() => {
                            const next = [...items];
                            [next[i - 1], next[i]] = [next[i]!, next[i - 1]!];
                            save(next, "Order saved.");
                          }}
                        >
                          ↑
                        </button>
                      )}
                      {!readOnly && !fixed && (
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Delete"
                          disabled={pending}
                          onClick={() => {
                            if (window.confirm(`Delete item ${i + 1}? You can add it again, or see it in the audit log.`))
                              save(
                                items.filter((_, j) => j !== i),
                                "Deleted.",
                              );
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </span>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={cols.length + 2} className="meta">
                    {items.length ? "Nothing matches." : "Nothing here yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {err && !edit && (
          <p className="err" role="alert">
            {err}
          </p>
        )}
        <p className="meta">The order here is the order on the website.</p>
      </div>
      {edit && (
        <ItemSheet
          contentKey={contentKey}
          title={edit.i === null ? `New: ${label}` : `${label}: item ${edit.i + 1}`}
          item={edit.item}
          template={itemTemplate(edit.item)}
          rules={rules}
          readOnly={readOnly}
          pending={pending}
          err={err}
          onClose={() => setEdit(null)}
          onSave={(item) => {
            const next = edit.i === null ? [...items, item] : items.map((x, j) => (j === edit.i ? item : x));
            save(next, edit.i === null ? "Added. The website shows it now." : "Saved. The website shows the change now.", () => setEdit(null));
          }}
        />
      )}
    </>
  );
}

function ItemSheet({
  contentKey,
  title,
  item,
  template,
  rules,
  readOnly,
  pending,
  err,
  onClose,
  onSave,
}: {
  contentKey: string;
  title: string;
  item: Json;
  template: Json;
  rules: ContentRules;
  readOnly: boolean;
  pending: boolean;
  err: string;
  onClose: () => void;
  onSave: (item: Json) => void;
}) {
  const [draft, setDraft] = useState<Json>(item);
  const areas = contentKey === "areaRates" && !readOnly;
  const [geo, setGeo] = useState<{ pin: string; state: "busy" | "found" | "miss"; text: string; at?: string }>({ pin: pinOf(item), state: "found", text: "" });
  const [, startGeo] = useTransition();

  /** Area rates: a new 6-digit pincode fills area, district, state, latitude and longitude from the map. */
  function locate(pin: string) {
    setGeo({ pin, state: "busy", text: `Finding ${pin} on the map…` });
    startGeo(async () => {
      const r = await findPincode(pin);
      if (!r.ok) return setGeo({ pin, state: "miss", text: r.error });
      const p = r.place;
      setDraft((d) =>
        isObject(d) && pinOf(d) === pin ? { ...d, area: p.place || d.area || "", district: p.district || d.district || "", state: p.state || d.state || "", lat: p.lat, lng: p.lng } : d,
      );
      setGeo({ pin, state: "found", text: `Filled in from the map: ${[p.place, p.district, p.state].filter(Boolean).join(", ")}. Check the area name.`, at: `${p.lat},${p.lng}` });
    });
  }

  function change(next: Json) {
    setDraft(next);
    const pin = pinOf(next);
    if (areas && pin !== geo.pin && /^[1-9]\d{5}$/.test(pin)) locate(pin);
  }

  return (
    <Sheet title={title} onClose={onClose} wide onSubmit={() => !readOnly && onSave(draft)}>
      {areas && (
        <div className={`geo-note ${geo.text ? geo.state : "idle"}`} role="status">
          <span>{geo.text || "Type the pincode: area, district, state, latitude and longitude fill in from the map. Then enter the rates."}</span>
          {geo.at && (
            <a href={`https://www.google.com/maps/search/?api=1&query=${geo.at}`} target="_blank" rel="noopener noreferrer">
              Check on the map ↗
            </a>
          )}
          {/^[1-9]\d{5}$/.test(pinOf(draft)) && geo.state !== "busy" && (
            <button type="button" className="btn ghost sm" onClick={() => locate(pinOf(draft))}>
              Find again
            </button>
          )}
        </div>
      )}
      <ShapeEditor value={draft} template={template} onChange={change} options={{ readOnly, ...rules, fixedLength: false }} />
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      {!readOnly && (
        <button className="btn" type="submit" disabled={pending} style={{ width: "max-content" }}>
          {pending ? "Saving…" : "Save"}
        </button>
      )}
    </Sheet>
  );
}
