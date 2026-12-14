"use client";

/**
 * ABOUT BOOK: the SGK story as an open hardcover book. Picture on the left
 * page, title and text on the right.
 *
 *  - Wide screens: ◀ ▶ buttons, arrow keys or a swipe turn the page with a
 *    3D page-turn animation (skipped when the visitor asked for less motion).
 *  - Phones (under 720 px): one page per screen; swipe sideways, with dots.
 *
 * Client Component: page turning is interaction.
 * How the turn works: during a turn the book shows the old picture and the
 * new text (going forward) underneath, and a "sheet" with the old text on its
 * front and the new picture on its back rotates over the spine.
 */

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { AboutPage } from "@/types/content";

type Turn = { from: number; to: number; flipped: boolean };

function Body({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  return lines.length > 1 ? (
    <ul>
      {lines.map((l) => (
        <li key={l}>{l}</li>
      ))}
    </ul>
  ) : (
    <p>{lines[0]}</p>
  );
}

function Media({ page, priority }: { page: AboutPage; priority?: boolean }) {
  return (
    <div className="bk-media">
      <Image
        src={page.image.src}
        alt={page.image.alt}
        fill
        sizes="(min-width: 1200px) 560px, 50vw"
        priority={priority}
        className="object-cover object-[50%_20%]"
      />
    </div>
  );
}

export function AboutBook({ pages }: { pages: AboutPage[] }) {
  const n = pages.length;
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const reduced = usePrefersReducedMotion();
  const swipeX = useRef<number | null>(null);

  const left = (i: number): ReactNode => {
    const pg = pages[i];
    return pg ? (
      <div className="leaf left">
        <Media page={pg} priority={i === 0} />
      </div>
    ) : null;
  };
  const right = (i: number): ReactNode => {
    const pg = pages[i];
    return pg ? (
      <div className="leaf right">
        <span className="pg">
          page {i + 1} of {n}
        </span>
        <h2>{pg.title}</h2>
        <Body text={pg.text} />
      </div>
    ) : null;
  };

  const go = (dir: number) => {
    // A second click during a turn finishes the first one at once.
    const from = turn ? turn.to : page;
    const to = Math.max(0, Math.min(n - 1, from + dir));
    if (to === from) return;
    setPage(to);
    setTurn(reduced ? null : { from, to, flipped: false });
  };

  // Start the rotation one frame after the sheet appears, so the browser animates it.
  useEffect(() => {
    if (!turn) return;
    if (turn.flipped) {
      const done = setTimeout(() => setTurn(null), 1000); // in case transitionend never fires
      return () => clearTimeout(done);
    }
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setTurn((t) => (t ? { ...t, flipped: true } : t)));
    });
    return () => cancelAnimationFrame(id);
  }, [turn]);

  let spread: ReactNode;
  let sheet: ReactNode = null;
  if (turn) {
    const fwd = turn.to > turn.from;
    spread = fwd ? (
      <>
        {left(turn.from)}
        {right(turn.to)}
      </>
    ) : (
      <>
        {left(turn.to)}
        {right(turn.from)}
      </>
    );
    sheet = (
      <div
        className={cn("turn", fwd ? "fwd" : "back")}
        style={{
          transform: turn.flipped ? `rotateY(${fwd ? -180 : 180}deg)` : undefined,
        }}
        onTransitionEnd={(e) => e.target === e.currentTarget && setTurn(null)}
        aria-hidden="true"
      >
        <div className="face f">{fwd ? right(turn.from) : left(turn.from)}</div>
        <div className="face b">{fwd ? left(turn.to) : right(turn.to)}</div>
      </div>
    );
  } else {
    spread = (
      <>
        {left(page)}
        {right(page)}
      </>
    );
  }

  const navBtn =
    "size-[42px] cursor-pointer rounded-full border-[1.5px] border-accent bg-transparent text-base text-accent transition-[background-color,color,transform] enabled:hover:bg-accent enabled:hover:text-accent-ink enabled:active:scale-[.92] disabled:cursor-default disabled:opacity-35";

  return (
    <div className="grid justify-items-center gap-3.5">
      {/* Wide screens: the open book */}
      <div className="book-cover max-[719px]:hidden">
        <span className="book-stack" aria-hidden="true" />
        <div
          className="book"
          tabIndex={0}
          aria-live="polite"
          aria-label="About book. Use the arrow keys or swipe to turn pages."
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          onPointerDown={(e) => (swipeX.current = e.clientX)}
          onPointerUp={(e) => {
            if (swipeX.current == null) return;
            const dx = e.clientX - swipeX.current;
            swipeX.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}
        >
          {spread}
          {sheet}
        </div>
      </div>
      <div className="flex items-center gap-3.5 font-body text-sm font-medium max-[719px]:hidden">
        <button type="button" className={navBtn} aria-label="Previous page" disabled={page === 0} onClick={() => go(-1)}>
          ◀
        </button>
        <span className="tabular-nums">
          page {page + 1} of {n}
        </span>
        <button type="button" className={navBtn} aria-label="Next page" disabled={page === n - 1} onClick={() => go(1)}>
          ▶
        </button>
      </div>

      {/* Phones: one page per screen */}
      <MobileBook pages={pages} />
    </div>
  );
}

function MobileBook({ pages }: { pages: AboutPage[] }) {
  const n = pages.length;
  const box = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const reduced = usePrefersReducedMotion();
  const goTo = (i: number) => {
    const el = box.current;
    if (!el) return;
    el.scrollTo({
      left: Math.max(0, Math.min(n - 1, i)) * el.clientWidth,
      behavior: reduced ? "auto" : "smooth",
    });
  };
  const icon = "grid size-9 place-items-center rounded-full border border-line bg-transparent text-fg";

  return (
    <div className="hidden w-full gap-3 max-[719px]:grid">
      <div
        ref={box}
        tabIndex={0}
        aria-label="About book, swipe for the next page"
        className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-card border border-line bg-surface outline-none"
        onScroll={(e) => setCur(Math.min(n - 1, Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth))))}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") goTo(cur + 1);
          if (e.key === "ArrowLeft") goTo(cur - 1);
        }}
      >
        {pages.map((pg, k) => (
          <div key={pg.title} className="flex-[0_0_100%] snap-start [scroll-snap-stop:always]">
            <div className="relative aspect-[4/3] overflow-hidden bg-brand-deep">
              <Image src={pg.image.src} alt={pg.image.alt} fill sizes="100vw" loading={k === 0 ? "eager" : "lazy"} className="object-cover object-[50%_20%]" />
            </div>
            <div className="grid gap-2.5 px-[18px] pb-[22px] pt-[18px] [&_li]:leading-[1.7] [&_p]:leading-[1.7] [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-1.5 [&_ul]:pl-[18px]">
              <span className="font-mono text-xs text-muted">
                page {k + 1} of {n}
              </span>
              <h2 className="text-2xl text-brand dark:text-accent">{pg.title}</h2>
              <Body text={pg.text} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex w-full items-center justify-center gap-2">
        <button type="button" className={icon} aria-label="Previous page" onClick={() => goTo(cur - 1)}>
          ‹
        </button>
        <span className="flex">
          {pages.map((pg, k) => (
            <button
              key={pg.title}
              type="button"
              aria-label={`Page ${k + 1}`}
              aria-current={k === cur ? "true" : undefined}
              onClick={() => goTo(k)}
              className="group grid h-7 w-[22px] cursor-pointer place-items-center border-0 bg-transparent p-0"
            >
              <span className="h-2 w-2 rounded-full bg-line transition-[width,background-color] group-aria-[current=true]:w-5 group-aria-[current=true]:bg-accent" />
            </button>
          ))}
        </span>
        <span className="text-[13.5px] text-muted tabular-nums">
          {cur + 1} / {n}
        </span>
        <button type="button" className={icon} aria-label="Next page" onClick={() => goTo(cur + 1)}>
          ›
        </button>
      </div>
    </div>
  );
}
