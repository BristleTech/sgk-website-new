"use client";

/**
 * SHAPE EDITOR: draws a form for any piece of content, following its template
 * (the sample in src/data). See src/lib/content/shape.ts for the rules.
 *
 *   text        -> a text box (a bigger box for long or multi-line text,
 *                  a date picker for "2026-12-15", a dropdown when the field
 *                  has fixed choices, a picture with Upload / Choose for a
 *                  picture field such as a slide's src)
 *   number      -> a number box          yes / no -> a tick box
 *   list        -> one row or card per item, with move up / down, remove and add
 *   group       -> its fields; groups with free names ("states") can gain entries
 */
import Image from "next/image";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import {
  blankFrom,
  choicesFor,
  DYNAMIC_FIELDS,
  isObject,
  isTuple,
  itemTemplates,
  labelFor,
  templateForItem,
  type Choices,
  type Json,
  type JsonObject,
} from "@/lib/content/shape";
import { ImageField } from "./ImageField";

export type EditorOptions = {
  readOnly?: boolean;
  choices?: Choices;
  /** Fields shown but not editable (e.g. the slug of a legal page). */
  locked?: readonly string[];
  /** The top-level list can't gain or lose items (e.g. the three legal pages). */
  fixedLength?: boolean;
  /** Top-level fields left out of the form because the page edits them another way (e.g. social links). */
  hidden?: readonly string[];
};

type Ctx = Required<Pick<EditorOptions, "readOnly">> & { choices: Choices; locked: Set<string>; fixedLength: boolean; idBase: string; hidden: Set<string> };

const input =
  "w-full rounded-[9px] border border-line bg-bg px-2.5 py-2 font-body text-[14px] text-fg focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-70";
const smallBtn = "rounded-md border border-line bg-surface px-2 py-1 text-[12px] font-semibold text-fg hover:border-accent disabled:opacity-40";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Picture fields: named like one, and holding (or, when empty, sampled with) a picture path. */
const PIC_FIELD = /^(src|poster|image|photo|picture)$/i;
const PIC_PATH = /^\/(img|media)\/[\w.-]+\.(jpe?g|png|webp)$/i;
const PIC_LABEL: Record<string, string> = { src: "Picture", poster: "Cover picture (shown before the video plays)" };
const fieldOf = (path: string) => path.split(".").pop()?.replace(/\[\d+\]$/, "") ?? "";
const domId = (ctx: Ctx, path: string) => `${ctx.idBase}-${path.replace(/[^\w-]/g, "_")}`;

/** The picture of a list item (a slide's src, or its media's src, or a video's cover), for its card's thumbnail. */
function picOf(item: Json): string | null {
  if (!isObject(item)) return null;
  const media = isObject(item.media) ? item.media : item;
  for (const k of ["src", "poster", "image", "photo"]) {
    const v = media[k];
    if (typeof v === "string" && PIC_PATH.test(v)) return v;
  }
  return null;
}

/** A second line for a list item's row: its first descriptive text that isn't the title. */
function subOf(item: Json, title: string): string {
  if (!isObject(item)) return "";
  for (const k of ["text", "caption", "a", "answer", "quote", "description", "url", "href", "value"]) {
    const v = item[k];
    if (typeof v === "string" && v.trim() && v !== title) return v.replace(/\s+/g, " ").trim();
    if (typeof v === "number") return String(v);
  }
  return "";
}

/** A readable title for a list item: its first non-empty name-like text. */
function titleOf(item: Json, i: number): string {
  if (isObject(item)) {
    for (const k of ["title", "name", "q", "place", "area", "caption", "label", "slug", "id"]) {
      const v = item[k];
      if (typeof v === "string" && v.trim()) return v.length > 70 ? `${v.slice(0, 70)}…` : v;
    }
    const tag = item.type ?? item.kind;
    if (typeof tag === "string") return `${labelFor(tag)} ${i + 1}`;
  }
  return `Item ${i + 1}`;
}

export function ShapeEditor({ value, template, onChange, options = {} }: { value: Json; template: Json; onChange: (v: Json) => void; options?: EditorOptions }) {
  const idBase = useId().replace(/:/g, "");
  const ctx: Ctx = {
    readOnly: !!options.readOnly,
    choices: options.choices ?? {},
    locked: new Set(options.locked ?? []),
    fixedLength: !!options.fixedLength,
    idBase,
    hidden: new Set(options.hidden ?? []),
  };
  return (
    <div className="shape-ed">
      <Node value={value} template={template} path="" onChange={onChange} ctx={ctx} root />
    </div>
  );
}

type NodeProps = { value: Json; template: Json; path: string; onChange: (v: Json) => void; ctx: Ctx; label?: string; root?: boolean };

function Node(props: NodeProps) {
  const { value, template } = props;
  if (Array.isArray(template)) return isTuple(template) ? <TupleNode {...props} /> : <ListNode {...props} />;
  if (isObject(template)) return DYNAMIC_FIELDS.has(fieldOf(props.path)) ? <DynamicNode {...props} /> : <GroupNode {...props} />;
  if (typeof template === "boolean") return <BoolField {...props} />;
  if (typeof template === "number") return <NumberField {...props} />;
  return <TextField {...props} value={typeof value === "string" ? value : String(value ?? "")} />;
}

function Labelled({ id, label, children, wide }: { id: string; label?: string; children: ReactNode; wide?: boolean }) {
  if (!label) return <>{children}</>;
  return (
    <div className={cn("grid content-start gap-1", wide && "col-span-full")}>
      <label htmlFor={id} className="text-[12.5px] font-medium text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

function TextField({ value, template, path, onChange, ctx, label }: NodeProps & { value: string }) {
  const id = domId(ctx, path);
  const field = fieldOf(path);
  const locked = ctx.readOnly || ctx.locked.has(field);
  const choices = choicesFor(ctx.choices, path);
  if (choices)
    return (
      <Labelled id={id} label={label}>
        <select id={id} value={value} disabled={locked} onChange={(e) => onChange(e.target.value)} className={input}>
          {!choices.includes(value) && <option value={value}>{value || "Choose…"}</option>}
          {choices.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Labelled>
    );
  const sample = typeof template === "string" ? template : "";
  if (PIC_FIELD.test(field) && (PIC_PATH.test(value) || (!value && PIC_PATH.test(sample))))
    return <ImageField id={id} label={PIC_LABEL[field] ?? label ?? "Picture"} value={value} onChange={onChange} disabled={locked} />;
  const long = value.length > 70 || value.includes("\n") || sample.length > 90 || sample.includes("\n");
  if (long)
    return (
      <Labelled id={id} label={label} wide>
        <textarea id={id} value={value} disabled={locked} rows={Math.min(12, Math.max(3, Math.ceil(value.length / 90) + value.split("\n").length))} onChange={(e) => onChange(e.target.value)} className={input} />
      </Labelled>
    );
  return (
    <Labelled id={id} label={label}>
      <input id={id} type={DATE.test(sample) && (DATE.test(value) || !value) ? "date" : "text"} value={value} disabled={locked} onChange={(e) => onChange(e.target.value)} className={input} />
    </Labelled>
  );
}

function NumberField({ value, path, onChange, ctx, label }: NodeProps) {
  const id = domId(ctx, path);
  return (
    <Labelled id={id} label={label}>
      <input
        id={id}
        type="number"
        step="any"
        value={typeof value === "number" ? value : 0}
        disabled={ctx.readOnly || ctx.locked.has(fieldOf(path))}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        className={cn(input, "tabular-nums")}
      />
    </Labelled>
  );
}

function BoolField({ value, path, onChange, ctx, label }: NodeProps) {
  const id = domId(ctx, path);
  return (
    <label htmlFor={id} className="flex items-center gap-2 self-end py-2 text-[14px]">
      <input id={id} type="checkbox" checked={value === true} disabled={ctx.readOnly} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--accent)]" />
      {label ?? "Yes"}
    </label>
  );
}

function TupleNode({ value, template, path, onChange, ctx, label }: NodeProps) {
  const t = template as Json[];
  const v = Array.isArray(value) ? value : (blankFrom(template) as Json[]);
  return (
    <fieldset className="grid gap-1">
      {label && <legend className="mb-1 text-[12.5px] font-medium text-muted">{label}</legend>}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-2">
        {t.map((part, i) => (
          <Node key={i} value={v[i] ?? blankFrom(part)} template={part} path={`${path}[${i}]`} ctx={ctx} onChange={(x) => onChange(t.map((_, j) => (j === i ? x : (v[j] ?? blankFrom(t[j]!)))))} />
        ))}
      </div>
    </fieldset>
  );
}

function ListNode({ value, template, path, onChange, ctx, label, root }: NodeProps) {
  const items = Array.isArray(value) ? value : [];
  const t = template as Json[];
  const fallback = t.length ? t : items;
  const { field, byVariant } = itemTemplates(fallback);
  const canResize = !ctx.readOnly && !(root && ctx.fixedLength);
  const plain = fallback.length > 0 && fallback.every((x) => typeof x !== "object" || x === null);
  const set = (next: Json[]) => onChange(next);
  const move = (i: number, d: number) => {
    const next = [...items];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x!);
    set(next);
  };
  const add = (variant: string) => {
    const t0 = byVariant.get(variant) ?? fallback[0] ?? "";
    const blank = blankFrom(t0);
    set([...items, field && isObject(blank) ? { ...blank, [field]: variant } : blank]);
  };

  const controls = (i: number) =>
    canResize && (
      <span className="ml-auto flex shrink-0 gap-1">
        <button type="button" className={smallBtn} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move item ${i + 1} up`}>
          ↑
        </button>
        <button type="button" className={smallBtn} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move item ${i + 1} down`}>
          ↓
        </button>
        <button
          type="button"
          className={cn(smallBtn, "text-st-sold")}
          onClick={() => confirm(`Remove "${titleOf(items[i]!, i)}"?`) && set(items.filter((_, j) => j !== i))}
          aria-label={`Remove item ${i + 1}`}
        >
          ✕
        </button>
      </span>
    );

  return (
    <fieldset className={cn("grid items-start gap-2", !root && "col-span-full")}>
      {label && <legend className="mb-1 text-[13px] font-semibold">{label}</legend>}
      {items.map((item, i) => {
        const it = templateForItem(fallback, item) ?? blankFrom(fallback[0] ?? "");
        const childPath = `${path}[${i}]`;
        if (plain || Array.isArray(it))
          return (
            <div key={i} className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Node value={item} template={it} path={childPath} ctx={ctx} onChange={(x) => set(items.map((y, j) => (j === i ? x : y)))} />
              </div>
              {controls(i)}
            </div>
          );
        return (
          <details key={i} className="se-item group rounded-lg border border-line bg-surface" open={items.length <= 2}>
            <summary className="summary-plain flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
              {picOf(item) && (
                <span className="relative h-12 w-20 flex-none overflow-hidden rounded-md bg-line">
                  <Image src={picOf(item)!} alt="" fill sizes="80px" unoptimized className="object-cover" />
                </span>
              )}
              {isObject(item) && isObject(item.media) && item.media.kind === "plan" && (
                <span className="grid h-12 w-20 flex-none place-items-center rounded-md bg-accent-soft text-[11.5px] font-semibold text-accent" title="This slide draws the first project's layout">
                  Layout
                </span>
              )}
              <span className="grid min-w-0 flex-1 basis-44 gap-0.5">
                <span className="text-[14px] font-semibold leading-snug [overflow-wrap:anywhere]">
                  <span className="mr-1.5 text-muted tabular-nums">{i + 1}.</span>
                  {titleOf(item, i)}
                </span>
                {subOf(item, titleOf(item, i)) && <span className="truncate text-[12.5px] text-muted">{subOf(item, titleOf(item, i))}</span>}
              </span>
              <span className="se-toggle flex-none text-[12.5px] font-semibold text-accent" aria-hidden="true" />
              {controls(i)}
            </summary>
            <div className="border-t border-line p-3">
              <Node value={item} template={it} path={childPath} ctx={ctx} onChange={(x) => set(items.map((y, j) => (j === i ? x : y)))} />
            </div>
          </details>
        );
      })}
      {items.length === 0 && <p className="text-[13px] text-muted">Nothing here yet.</p>}
      {canResize && fallback.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {field ? (
            [...byVariant.keys()].map((v) => (
              <button key={v} type="button" className={smallBtn} onClick={() => add(v)}>
                + Add {labelFor(v).toLowerCase()}
              </button>
            ))
          ) : (
            <button type="button" className={smallBtn} onClick={() => add("")}>
              + Add {label ? labelFor(fieldOf(path)).toLowerCase().replace(/s$/, "") : "item"}
            </button>
          )}
        </div>
      )}
    </fieldset>
  );
}

function GroupNode({ value, template, path, onChange, ctx, label }: NodeProps) {
  const v: JsonObject = isObject(value) ? value : {};
  const t = template as JsonObject;
  const tag = typeof v.type === "string" ? "type" : typeof v.kind === "string" ? "kind" : null;
  const keys = Object.keys(t).filter((k) => k !== tag && !(path === "" && ctx.hidden.has(k)));
  const body = (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
      {tag && <p className="col-span-full text-[12.5px] text-muted">Kind: {labelFor(String(v[tag]))}</p>}
      {keys.map((k) => (
        <Node
          key={k}
          value={k in v ? v[k]! : blankFrom(t[k]!)}
          template={t[k]!}
          path={path ? `${path}.${k}` : k}
          label={labelFor(k)}
          ctx={ctx}
          onChange={(x) => onChange({ ...v, [k]: x })}
        />
      ))}
    </div>
  );
  if (!label) return body;
  return (
    <fieldset className="col-span-full grid gap-2 rounded-lg border border-dashed border-line p-3">
      <legend className="px-1 text-[13px] font-semibold">{label}</legend>
      {body}
    </fieldset>
  );
}

/** A group with free entry names, e.g. stamp duty by state. */
function DynamicNode({ value, template, path, onChange, ctx, label }: NodeProps) {
  const v: JsonObject = isObject(value) ? value : {};
  const first = Object.values(template as JsonObject)[0] ?? "";
  const entries = Object.entries(v);
  const rename = (from: string, to: string) => onChange(Object.fromEntries(entries.map(([k, x]) => [k === from ? to : k, x])));
  return (
    <fieldset className="col-span-full grid gap-2 rounded-lg border border-dashed border-line p-3">
      {label && <legend className="px-1 text-[13px] font-semibold">{label}</legend>}
      {entries.map(([k, item], i) => (
        <div key={i} className="grid gap-2 rounded-lg border border-line bg-surface p-3">
          <div className="flex items-end gap-2">
            <label className="grid flex-1 gap-1 text-[12.5px] font-medium text-muted">
              Name
              <input value={k} disabled={ctx.readOnly} onChange={(e) => rename(k, e.target.value)} className={input} />
            </label>
            {!ctx.readOnly && (
              <button type="button" className={cn(smallBtn, "text-st-sold")} onClick={() => confirm(`Remove "${k}"?`) && onChange(Object.fromEntries(entries.filter(([x]) => x !== k)))}>
                ✕
              </button>
            )}
          </div>
          <Node value={item} template={first} path={`${path}.${k || i}`} ctx={ctx} onChange={(x) => onChange({ ...v, [k]: x })} />
        </div>
      ))}
      {!ctx.readOnly && (
        <button
          type="button"
          className={cn(smallBtn, "justify-self-start")}
          onClick={() => {
            let name = "New";
            for (let n = 2; name in v; n++) name = `New ${n}`;
            onChange({ ...v, [name]: blankFrom(first) });
          }}
        >
          + Add entry
        </button>
      )}
    </fieldset>
  );
}
