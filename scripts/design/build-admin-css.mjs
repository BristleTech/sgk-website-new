/**
 * Builds src/app/admin/design.css from the design export's stylesheet
 * (design/index.html), so the staff admin looks exactly like the design.
 *
 *   node scripts/design/build-admin-css.mjs
 *
 * Every rule is scoped to .sgk-admin (the admin wrapper), so the public site
 * is untouched. Dark-theme rules are dropped (the site is light only), the
 * fonts point at the ones next/font loads, and keyframes get an "sgka-" prefix.
 */
import { readFileSync, writeFileSync } from "node:fs";
import postcss from "postcss";

const html = readFileSync("design/index.html", "utf8");
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).sort((a, b) => b.length - a.length)[0];
const root = postcss.parse(css);
const SCOPE = ".sgk-admin";
const frames = new Set();

root.walkAtRules("keyframes", (at) => {
  frames.add(at.params);
  at.params = `sgka-${at.params}`;
});
root.walkAtRules("media", (at) => {
  if (/prefers-color-scheme:\s*dark/.test(at.params)) at.remove();
});
root.walkAtRules("import", (at) => at.remove());

root.walkRules((rule) => {
  if (rule.parent?.type === "atrule" && /keyframes/.test(rule.parent.name)) return;
  const sels = rule.selectors
    .filter((s) => !/data-theme="?dark/.test(s))
    .map((s) => {
      s = s.replace(/:root\[data-theme="?light"?\]/g, ":root");
      if (s === ":root" || s === "html" || s === "body" || s === "html,body") return SCOPE;
      // "body.x" / "body::before" attach to the wrapper itself; "body .x" goes inside it.
      if (/^(html|body)\b/.test(s)) return s.replace(/^(html|body)\b/, SCOPE);
      if (s.startsWith(":root")) return s.replace(":root", SCOPE);
      if (s === "*" || s.startsWith("*")) return `${SCOPE} ${s}`;
      if (s.startsWith("::")) return `${SCOPE} ${s}`;
      return `${SCOPE} ${s}`;
    });
  if (!sels.length) return rule.remove();
  rule.selectors = [...new Set(sels)];
});

root.walkDecls((d) => {
  if (/^animation(-name)?$/.test(d.prop)) for (const f of frames) d.value = d.value.replace(new RegExp(`\\b${f}\\b`, "g"), `sgka-${f}`);
  if (d.prop === "--f-display") d.value = "var(--font-sora), ui-sans-serif, system-ui, sans-serif";
  if (d.prop === "--f-body") d.value = 'var(--font-inter), ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  if (d.prop === "--f-mono") d.value = "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace";
  if (d.prop === "--f-script") d.value = 'var(--font-dancing-script), "Segoe Script", cursive';
  // Paths in the design are relative to design/; the site serves its pictures from /img.
  if (/url\(/.test(d.value)) d.value = d.value.replace(/url\((["']?)img\//g, "url($1/img/");
});

const out = `/* GENERATED from design/index.html by scripts/design/build-admin-css.mjs. Do not edit by hand. */\n${root.toString()}\n`;
writeFileSync("src/app/admin/design.css", out);
console.log("wrote src/app/admin/design.css", out.length, "bytes");
