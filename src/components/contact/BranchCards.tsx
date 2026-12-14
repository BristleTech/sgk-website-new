"use client";

/**
 * BRANCH CARDS (contact page): one card per office.
 * Clicking a card (or its name) opens it: it then spans the whole row and shows
 * a drawn map that opens Google Maps in a new tab. The first branch starts open.
 *
 * Why a drawn map and not a Google Maps embed? An embed loads Google's scripts
 * and cookies for every visitor. Swap MapArt for an <iframe> later if wanted.
 */

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { telLink, whatsappLink } from "@/lib/format";
import type { Branch } from "@/types/content";

const mapsHref = (b: Branch) => b.mapsUrl || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(b.address);

/** Drawn street map with a red pin. Seeded from the branch id so it never changes. */
function MapArt({ b }: { b: Branch }) {
  let seed = [...b.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const city = (b.address.split(",")[0] ?? "").trim();
  const ang = Math.round(rnd() * 30 - 15);
  const bend = Math.round(rnd() * 60 + 20);
  const blocks = Array.from({ length: 22 }, () => ({
    x: Math.round(rnd() * 560),
    y: Math.round(rnd() * 340),
    w: 30 + Math.round(rnd() * 50),
    h: 20 + Math.round(rnd() * 34),
  }));
  const park1 = 60 + Math.round(rnd() * 80);
  const park2x = 400 + Math.round(rnd() * 60);
  const park2y = 60 + Math.round(rnd() * 40);
  return (
    <a
      href={mapsHref(b)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${b.name} in Google Maps (new tab)`}
      className="group/map relative block min-h-[300px] overflow-hidden bg-accent-soft text-[#1b221c] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-gold min-[900px]:min-h-[360px]"
    >
      <svg
        viewBox="0 0 600 380"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 size-full transition-transform duration-500 group-hover/map:scale-[1.04]"
      >
        <rect width="600" height="380" fill="#f3f1ea" />
        <path d={`M0 ${300 - bend} C 150 ${330 - bend}, 260 250, 600 280`} fill="none" stroke="#bfe0f2" strokeWidth="26" strokeLinecap="round" />
        <rect x={park1} y="40" width="120" height="78" rx="14" fill="#d6ebcd" />
        <rect x={park2x} y={park2y} width="110" height="70" rx="14" fill="#d6ebcd" />
        {blocks.map((k, i) => (
          <rect key={i} x={k.x} y={k.y} width={k.w} height={k.h} rx="4" fill="#e9ece4" />
        ))}
        <g transform={`rotate(${ang} 300 190)`}>
          <path d="M-60 190 H660" stroke="#fff" strokeWidth="22" />
          <path d="M-60 190 H660" stroke="#f6c453" strokeWidth="12" />
          <path d="M300 -60 V440" stroke="#fff" strokeWidth="16" />
          <path d="M120 -60 V440 M480 -60 V440 M-60 80 H660 M-60 300 H660" stroke="#fff" strokeWidth="9" />
        </g>
        <ellipse cx="300" cy="196" rx="20" ry="6" fill="rgba(0,0,0,.18)" />
        <path d="M300 194 c-18 -22 -30 -36 -30 -54 a30 30 0 0 1 60 0 c0 18 -12 32 -30 54z" fill="#c62828" />
        <circle cx="300" cy="140" r="11" fill="#fff" />
      </svg>
      <span className="absolute top-[calc(50%-116px)] left-1/2 grid max-w-[min(80%,320px)] -translate-x-1/2 gap-0.5 rounded-[10px] bg-white px-3 py-2 text-center shadow-[0_4px_14px_rgba(0,0,0,.18)]">
        <b className="font-display text-[14px] leading-tight">{b.name}</b>
        <small className="text-xs text-[#5d675f]">{b.address}</small>
      </span>
      <span className="absolute top-3 left-3.5 rounded-full bg-white/85 px-[9px] py-1.5 text-[11px] leading-none font-semibold tracking-[.14em] text-[#5d675f] uppercase">
        {city}
      </span>
      <span className="absolute right-3.5 bottom-3.5 rounded-full bg-brand px-3.5 py-2.5 text-[13px] leading-none font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,.2)] transition-colors group-hover/map:bg-gold group-hover/map:text-gold-ink max-[640px]:right-auto max-[640px]:left-3.5">
        Open in Google Maps ↗
      </span>
    </a>
  );
}

export function BranchCards({ branches }: { branches: Branch[] }) {
  const [open, setOpen] = useState<string>(branches[0]?.id ?? "");
  const grid = useRef<HTMLDivElement>(null);

  function toggle(id: string) {
    const next = open === id ? "" : id;
    setOpen(next);
    if (next) {
      // After the card has grown, bring it into view (instantly if the visitor prefers less motion).
      requestAnimationFrame(() => {
        const card = grid.current?.querySelector<HTMLElement>(`[data-br="${id}"]`);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        card?.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "nearest",
        });
      });
    }
  }

  // A click anywhere on a closed card (not on a link or button) opens it.
  function onCardClick(e: MouseEvent<HTMLElement>, id: string) {
    if (open === id || (e.target as HTMLElement).closest("a,button")) return;
    toggle(id);
  }

  return (
    <div ref={grid} className="grid gap-4 min-[760px]:grid-cols-2 min-[1100px]:grid-cols-3">
      {branches.map((b, i) => {
        const isOpen = open === b.id;
        return (
          <article
            key={b.id}
            data-br={b.id}
            onClick={(e) => onCardClick(e, b.id)}
            className={cn(
              "grid min-w-0 content-start overflow-hidden rounded-card border border-t-[3px] border-line border-t-gold bg-surface transition-[transform,box-shadow,border-color] duration-200",
              isOpen
                ? "col-span-full border-accent border-t-gold shadow-lift min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.6fr)]"
                : "cursor-pointer hover:-translate-y-[3px] hover:border-accent hover:border-t-gold hover:shadow-lift",
            )}
          >
            <div className={cn("relative aspect-video overflow-hidden bg-tint", isOpen && "min-[900px]:aspect-auto min-[900px]:min-h-full")}>
              <Image
                src={b.photo}
                alt={`${b.name}`}
                fill
                sizes="(min-width: 1100px) 400px, (min-width: 760px) 50vw, 100vw"
                loading={i < 3 ? "eager" : "lazy"}
                className="object-cover"
              />
              {b.head && (
                <span className="absolute top-2.5 left-2.5 rounded-full bg-gold px-2.5 py-1.5 text-[11.5px] leading-none font-bold text-gold-ink">
                  Head office
                </span>
              )}
            </div>
            <div className="grid min-w-0 content-start gap-3 p-4">
              <h3 className="m-0 text-[18px]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(b.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 text-left font-display text-[18px] leading-[1.3] font-bold text-brand focus-visible:rounded focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-gold dark:text-accent"
                >
                  {b.name}
                  <span aria-hidden="true" className={cn("text-[13px] text-muted transition-transform", isOpen && "rotate-180")}>
                    ▾
                  </span>
                </button>
              </h3>
              <dl className="m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[14px] [&_a]:text-accent [&_dd]:m-0 [&_dd]:[overflow-wrap:anywhere] [&_dt]:text-muted">
                <dt>Address</dt>
                <dd>{b.address}</dd>
                <dt>Hours</dt>
                <dd>{b.hours}</dd>
                <dt>Phone</dt>
                <dd>
                  <a className="tabular-nums" href={telLink(b.phone)}>
                    {b.phone}
                  </a>
                </dd>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${b.email}`}>{b.email}</a>
                </dd>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={whatsappLink(b.whatsapp, `Hi SGK ${b.name}, I have a question.`)} target="_blank" rel="noopener noreferrer">
                    Chat on WhatsApp
                  </a>
                </dd>
              </dl>
              <div className="flex flex-wrap gap-2">
                <a className={buttonClass("primary", "sm")} href={mapsHref(b)} target="_blank" rel="noopener noreferrer">
                  Open in Google Maps ↗
                </a>
                <button type="button" className={buttonClass("ghost", "sm")} onClick={() => toggle(b.id)}>
                  {isOpen ? "Hide map" : "Show map"}
                </button>
              </div>
            </div>
            {isOpen && <MapArt b={b} />}
          </article>
        );
      })}
    </div>
  );
}
