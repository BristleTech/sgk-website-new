"use client";

/**
 * PICTURE FIELD for content forms (home page hero slides, featured slider ...).
 * Shows the picture, with "Upload a picture" (sent to /admin/upload, stored as
 * /media/...) and "Choose one already uploaded". No file paths to type.
 * The ShapeEditor uses it for any picture field (src, poster, image, photo).
 */
import Image from "next/image";
import { useState } from "react";
import { listPictures } from "./actions";

const MAX = 8 * 1024 * 1024;

export function ImageField({ id, label, value, onChange, disabled }: { id: string; label: string; value: string; onChange: (v: string) => void; disabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [pics, setPics] = useState<string[] | null>(null);
  const [open, setOpen] = useState(false);

  async function upload(file: File) {
    setMsg("");
    if (file.size > MAX) return setMsg("That picture is too big. Use one under 8 MB.");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const r = (await (await fetch("/admin/upload", { method: "POST", body })).json()) as { ok: boolean; src?: string; error?: string };
      if (!r.ok || !r.src) return setMsg(r.error ?? "The upload didn't work. Try again.");
      onChange(r.src);
      setPics((p) => (p ? [r.src!, ...p] : p));
      setMsg("Uploaded. Press Save to put it on the website.");
    } catch {
      setMsg("The upload didn't work. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function browse() {
    setOpen((o) => !o);
    if (pics) return;
    const r = await listPictures();
    if (!r.ok) return setMsg(r.error);
    setPics([...r.uploads, ...r.site]);
  }

  return (
    <div className="col-span-full grid content-start gap-1.5" role="group" aria-labelledby={`${id}-l`}>
      <span id={`${id}-l`} className="text-[12.5px] font-medium text-muted">
        {label}
      </span>
      <div className="img-field">
        <div className="img-thumb">
          {value ? <Image src={value} alt="" fill sizes="220px" unoptimized /> : <span className="meta">No picture yet</span>}
        </div>
        <div className="grid content-start gap-1.5">
          {!disabled && (
            <>
              <label className={`btn ghost sm mg-up${busy ? " busy" : ""}`}>
                {busy ? "Uploading…" : value ? "Upload a different picture" : "Upload a picture"}
                <input
                  id={id}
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
              <button type="button" className="btn ghost sm" style={{ width: "max-content" }} onClick={() => void browse()} aria-expanded={open}>
                {open ? "Hide pictures" : "Choose one already uploaded"}
              </button>
            </>
          )}
          <span className="meta">JPG, PNG or WebP, up to 8 MB. Wide pictures look best (about 1920 × 1080).</span>
          {msg && (
            <span className="meta" role="status">
              {msg}
            </span>
          )}
        </div>
      </div>
      {open && !disabled && (
        <div className="mg-pick" role="group" aria-label="Pictures already on the website">
          {!pics && <span className="meta">Loading…</span>}
          {pics?.map((p) => (
            <button
              key={p}
              type="button"
              className={value === p ? "on" : undefined}
              aria-pressed={value === p}
              title={p}
              onClick={() => {
                onChange(p);
                setOpen(false);
                setMsg("Chosen. Press Save to put it on the website.");
              }}
            >
              <Image src={p} alt="" fill sizes="90px" unoptimized />
            </button>
          ))}
          {pics && !pics.length && <span className="meta">No pictures yet. Upload one.</span>}
        </div>
      )}
    </div>
  );
}
