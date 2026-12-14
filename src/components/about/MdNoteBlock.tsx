/**
 * MD'S NOTE: the Managing Director's photo, message and signature on a light
 * green panel. Used on the About page (with a link to the full page) and on
 * /about/md-note (where the heading is the page's h1).
 */

import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/cn";
import type { MdNote } from "@/types/content";

export function MdNoteBlock({ note, asPage }: { note: MdNote; asPage?: boolean }) {
  const Heading = asPage ? "h1" : "h2";
  const paras = note.message
    .split(/\n\s*\n|\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <section
      aria-labelledby="md-h"
      className={cn(
        "mt-[clamp(24px,4vw,44px)] grid gap-[clamp(20px,3vw,40px)] rounded-[18px] border-t-4 border-gold bg-tint p-[clamp(16px,3vw,36px)] min-[860px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[860px]:items-center",
        !asPage && "reveal",
      )}
    >
      <figure className="relative m-0 aspect-[4/5] overflow-hidden rounded-card bg-brand-deep shadow-lift max-[859px]:aspect-square max-[859px]:max-h-[70vh]">
        <Image
          src={note.photo}
          alt={`${note.name}, ${note.designation}`}
          fill
          sizes="(min-width: 860px) 480px, 100vw"
          loading={asPage ? "eager" : "lazy"}
          className="object-cover object-[50%_20%]"
        />
      </figure>
      <div className="grid content-center gap-3.5">
        <Eyebrow>MD&apos;s Note</Eyebrow>
        <Heading id="md-h" className="heading-bar text-[clamp(26px,3.4vw,40px)] text-brand dark:text-accent">
          {note.title}
        </Heading>
        <div className="grid gap-3">
          {paras.map((p) => (
            <p key={p} className="m-0 text-[clamp(16px,1.35vw,18px)] leading-[1.75]">
              {p}
            </p>
          ))}
        </div>
        <div className="mt-1.5 grid gap-0.5">
          <Image
            src={note.signatureImage}
            alt={`Signature of ${note.name}`}
            width={300}
            height={72}
            className="mb-1.5 h-auto max-h-[72px] w-auto max-w-[300px] object-contain dark:invert"
          />
          <b>{note.name}</b>
          <span className="text-[13.5px] text-muted">{note.designation}</span>
        </div>
        {!asPage && (
          <ButtonLink href="/about/md-note" variant="ghost" size="sm" className="justify-self-start">
            Open MD&apos;s Note page
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
