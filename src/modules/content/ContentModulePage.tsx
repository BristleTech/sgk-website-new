/**
 * A CONTENT MODULE PAGE (/admin/settings, /admin/content, /admin/careers,
 * /admin/area-rates, /admin/calculators), laid out like the design: one tab
 * per content section (?key=), then its editor (a table for lists, a form for
 * groups of fields).
 */
import Link from "next/link";
import { CONTENT_RULES } from "@/lib/content/editor-options";
import { CONTENT, isContentKey, keysForModule } from "@/lib/content/keys";
import type { Json } from "@/lib/content/shape";
import { AHead, fmtWhen, RoNote } from "@/modules/admin/ui";
import type { AdminModule } from "@/modules/admin/modules";
import type { Level } from "@/modules/auth/permissions";
import { isDbConfigured } from "@/db";
import { getContentForEdit } from "@/modules/projects/data";
import { ContentKeyEditor } from "./ContentKeyEditor";

export async function ContentModulePage({ m, level, keyParam }: { m: AdminModule; level: Level; keyParam?: string }) {
  const keys = keysForModule(m.module);
  const key = isContentKey(keyParam) && keys.includes(keyParam) ? keyParam : keys[0]!;
  const entry = CONTENT[key];
  const { value, saved, updatedAt } = await getContentForEdit(key);
  const readOnly = level !== "edit" || !isDbConfigured();

  return (
    <>
      <AHead title={m.label} sub={m.about} />
      <RoNote level={level} />
      {!isDbConfigured() && <p className="err">The database isn&apos;t set up, so changes can&apos;t be saved.</p>}
      {keys.length > 1 && (
        <nav className="tabs" aria-label={`${m.label} sections`}>
          {keys.map((k) => (
            <Link key={k} href={`/admin/${m.slug}?key=${k}`} className={k === key ? "on" : undefined} aria-current={k === key ? "page" : undefined}>
              {CONTENT[k].label}
            </Link>
          ))}
        </nav>
      )}
      <p className="meta">
        {entry.about} {saved && updatedAt ? `Last saved ${fmtWhen(updatedAt)}.` : "Showing the sample content. Save to make it yours."}
      </p>
      {/* key resets the editor's state when switching tabs */}
      <ContentKeyEditor
        key={key}
        contentKey={key}
        label={entry.label}
        value={value}
        template={entry.sample as unknown as Json}
        rules={CONTENT_RULES[key] ?? {}}
        readOnly={readOnly}
        saved={saved}
      />
    </>
  );
}
