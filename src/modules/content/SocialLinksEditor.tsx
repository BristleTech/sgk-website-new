"use client";

/**
 * SOCIAL MEDIA (Admin > Settings > Contact and menus): the icons in the
 * website footer. One row per app: paste the page link, switch it on or off,
 * test it, move it left/right in the footer order. Apps not used yet are one
 * click away under "Add an app". Saved with the rest of the form.
 */
import { SocialIcon } from "@/components/ui/icons";
import { SOCIAL_APPS, socialApp, socialLinkProblem } from "@/lib/social";
import type { SocialLink, SocialName } from "@/types/content";

export function SocialLinksEditor({ value, onChange, readOnly }: { value: SocialLink[]; onChange: (v: SocialLink[]) => void; readOnly: boolean }) {
  const used = new Set(value.map((s) => s.name));
  const unused = SOCIAL_APPS.filter((a) => !used.has(a.name));
  const set = (i: number, patch: Partial<SocialLink>) => onChange(value.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: number) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x!);
    onChange(next);
  };
  const add = (name: SocialName) => onChange([...value, { name, url: "", enabled: true }]);
  const shown = value.filter((s) => s.enabled && s.url.trim()).length;

  return (
    <fieldset className="soc">
      <legend>Social media</legend>
      <p className="meta">
        The icons at the bottom of every page, in this order. {shown ? `${shown} showing on the website now.` : "None showing yet."}
      </p>

      <div className="soc-list">
        {value.map((s, i) => {
          const url = s.url.trim();
          const problem = url || s.enabled ? socialLinkProblem(s.name, url) : null;
          const id = `soc-${s.name}`;
          return (
            <div key={s.name} className={`soc-row${s.enabled ? "" : " off"}`}>
              <span className="soc-ic" aria-hidden="true">
                <SocialIcon name={s.name} />
              </span>
              <div className="soc-main">
                <label htmlFor={id} className="soc-name">
                  {s.name}
                </label>
                <input
                  id={id}
                  type="url"
                  inputMode="url"
                  value={s.url}
                  disabled={readOnly}
                  placeholder={socialApp(s.name)?.example}
                  aria-invalid={!!problem}
                  aria-describedby={problem ? `${id}-p` : undefined}
                  onChange={(e) => set(i, { url: e.target.value })}
                />
                {problem && (
                  <span id={`${id}-p`} className="err">
                    {problem}
                  </span>
                )}
              </div>
              <div className="soc-side">
                <label className="soc-show">
                  <input type="checkbox" checked={s.enabled} disabled={readOnly} onChange={(e) => set(i, { enabled: e.target.checked })} />
                  Show
                </label>
                {url && !problem && (
                  <a className="btn ghost sm" href={url} target="_blank" rel="noopener noreferrer">
                    Test ↗
                  </a>
                )}
                {!readOnly && (
                  <span className="soc-ctl">
                    <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${s.name} earlier`} title="Earlier in the footer">
                      ↑
                    </button>
                    <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${s.name} later`} title="Later in the footer">
                      ↓
                    </button>
                    <button
                      type="button"
                      className="rm"
                      onClick={() => confirm(`Remove ${s.name} from the footer?`) && onChange(value.filter((_, j) => j !== i))}
                      aria-label={`Remove ${s.name}`}
                      title="Remove"
                    >
                      ✕
                    </button>
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {!value.length && <p className="meta">No apps yet. Add one below.</p>}
      </div>

      {!readOnly && unused.length > 0 && (
        <div className="soc-add">
          <span className="meta">Add an app:</span>
          {unused.map((a) => (
            <button key={a.name} type="button" className="chip" onClick={() => add(a.name)}>
              <SocialIcon name={a.name} width={16} height={16} /> {a.name}
            </button>
          ))}
        </div>
      )}
    </fieldset>
  );
}
