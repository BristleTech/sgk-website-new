"use client";

/**
 * FAQ EXPLORER: search box + category chips + the questions grouped by category.
 * Filtering happens in the browser; every question is already in the page HTML,
 * so search engines and visitors without JavaScript still see them all.
 */

import { useId, useMemo, useState } from "react";
import { pillTab } from "@/components/tools/ToolTabs";
import { cn } from "@/lib/cn";
import type { Faq, FaqCategory } from "@/types/content";

const CATEGORIES: FaqCategory[] = ["Buying", "Legal", "Loans", "NRI", "Site visits"];

export function FaqExplorer({ faqs }: { faqs: Faq[] }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<FaqCategory | "All">("All");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = faqs.filter((f) => (cat === "All" || f.category === cat) && (!q || (f.q + " " + f.a).toLowerCase().includes(q)));
    return CATEGORIES.map((c) => ({
      c,
      items: shown.filter((f) => f.category === c),
    })).filter((g) => g.items.length);
  }, [faqs, query, cat]);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="grid gap-4">
      <div className="grid gap-3">
        <label htmlFor={`${id}-q`} className="sr-only">
          Search questions
        </label>
        <input
          id={`${id}-q`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions, e.g. loan, RERA, NRI"
          className="w-full max-w-[560px] rounded-full border border-line bg-surface px-4 py-2.5 text-[15px] focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
        />
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={pillTab(cat === c)}>
              {c}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {total} {total === 1 ? "question" : "questions"} shown
        </p>
      </div>
      {groups.length === 0 ? (
        <p className="rounded-card border border-dashed border-line p-5 text-center text-muted">No questions match. Ask us below.</p>
      ) : (
        groups.map((g) => (
          <section key={g.c} aria-labelledby={`${id}-${g.c}`} className="rounded-card border border-line bg-surface px-[18px] py-3">
            <h3 id={`${id}-${g.c}`} className="pt-1 text-accent">
              {g.c}
            </h3>
            {g.items.map((f) => (
              <details key={f.q} className={cn("group border-b border-line py-3 last:border-b-0")}>
                <summary className="summary-plain flex cursor-pointer justify-between gap-2.5 font-semibold after:font-bold after:text-accent after:content-['+'] group-open:after:content-['−']">
                  {f.q}
                </summary>
                <p className="mt-2 text-muted">{f.a}</p>
              </details>
            ))}
          </section>
        ))
      )}
    </div>
  );
}
