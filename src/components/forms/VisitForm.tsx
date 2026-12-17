"use client";

/**
 * BOOK A SITE VISIT FORM: project, a 3-month calendar, a time, number of
 * people, pickup point, and name + mobile.
 *
 * Client Component. "Today" is read in the browser (the page is built ahead
 * of time, so the server's date could be stale). Past days, closed dates and
 * days with no visits are greyed out. The request is saved as a "site visit"
 * lead in the admin's CRM, and the sales team is emailed.
 */

import Link from "next/link";
import { useId, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { dayKey, formatDay, slotsFor } from "@/lib/calc";
import { cleanMobile, isValidMobile } from "@/lib/format";
import type { VisitSlots } from "@/types/content";
import { submitLead } from "@/modules/leads/submit";
import { SelectField, TextField } from "./Field";
import { Honeypot } from "./Honeypot";
import { SuccessMessage } from "./SuccessMessage";
import { WhatsAppRedirect } from "./WhatsAppRedirect";

type Props = {
  projects: { slug: string; name: string; plotNos: number[] }[];
  slots: VisitSlots;
  initialProject?: string;
  initialPlot?: string;
};

type Done = { project: string; date: string; slot: string; people: number; pickup: string; mobile: string; slug: string; ref: string; whatsapp?: { url: string; delaySecs: number } };

const PICKUPS = ["None", "Hoskote", "Bengaluru"];
const noop = () => () => {};
const iconBtn = "grid size-[34px] place-items-center rounded-full border border-line bg-transparent text-fg disabled:opacity-35";

export function VisitForm({ projects, slots, initialProject, initialPlot }: Props) {
  const id = useId();
  // Today's date in the visitor's browser; null while the page is first drawn on the server.
  const today = useSyncExternalStore(noop, () => dayKey(new Date()), () => null);

  const startSlug = projects.some((p) => p.slug === initialProject) ? initialProject! : (projects[0]?.slug ?? "");
  const [project, setProject] = useState(startSlug);
  const [plot, setPlot] = useState(initialPlot ?? "");
  const [monthOffset, setMonthOffset] = useState(0);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [people, setPeople] = useState(2);
  const [pickup, setPickup] = useState("None");
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [pending, startSending] = useTransition();

  const p = projects.find((x) => x.slug === project);
  const plotOk = !!plot && !!p?.plotNos.includes(Number(plot));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!date || !slot) return setError("Pick a day and a time.");
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const mobile = cleanMobile(String(data.get("mobile") ?? ""));
    if (!name || !isValidMobile(mobile)) return setError("Enter your name and a 10-digit mobile number.");
    setError("");
    // Saved as a "site visit" lead in the admin's CRM; the sales team is emailed.
    startSending(async () => {
      const r = await submitLead({
        source: "visit",
        name,
        mobile,
        projectSlug: project,
        plotNo: plotOk ? plot : undefined,
        details: { date, slot, people: String(people), pickup },
        website: String(data.get("website") ?? ""),
      });
      if (r.ok) setDone({ project: p?.name ?? "", slug: project, date, slot, people, pickup, mobile, ref: r.ref, whatsapp: r.whatsapp });
      else setError(r.error);
    });
  }

  if (done) {
    return (
      <div className="grid max-w-[560px] gap-3.5 rounded-card border border-line bg-surface p-[18px]">
        <SuccessMessage title="Visit requested">
          <p className="tabular-nums">
            {done.project} · {formatDay(done.date)}, {done.slot} · {done.people} {done.people === 1 ? "person" : "people"}
            {done.pickup !== "None" ? ` · pickup from ${done.pickup}` : ""}
          </p>
          <p className="mt-2">Our team will confirm your visit on WhatsApp to {done.mobile}.</p>
          <p className="mt-1.5 tabular-nums">Reference {done.ref}</p>
        </SuccessMessage>
        {done.whatsapp && <WhatsAppRedirect url={done.whatsapp.url} delaySecs={done.whatsapp.delaySecs} />}
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link href={`/projects/${done.slug}`} className={buttonClass("ghost", "sm")}>
            Back to project
          </Link>
          <Button
            size="sm"
            onClick={() => {
              setDone(null);
              setDate("");
              setSlot("");
            }}
          >
            Book another visit
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-6 min-[860px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="grid min-w-0 content-start gap-4">
        <SelectField
          id={`${id}-project`}
          label="Project"
          value={project}
          onChange={(e) => {
            setProject(e.target.value);
            setPlot("");
          }}
        >
          {projects.map((x) => (
            <option key={x.slug} value={x.slug}>
              {x.name}
            </option>
          ))}
        </SelectField>
        {plotOk && (
          <p className="text-[13.5px] text-muted">
            For plot {plot} ·{" "}
            <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-accent underline" onClick={() => setPlot("")}>
              remove
            </button>
          </p>
        )}

        <div className="rounded-card border border-line bg-surface p-3.5">
          {today ? (
            <Calendar
              today={today}
              offset={monthOffset}
              setOffset={setMonthOffset}
              selected={date}
              slots={slots}
              onPick={(k) => {
                setDate(k);
                setSlot("");
              }}
            />
          ) : (
            <p className="py-24 text-center text-[13.5px] text-muted">Loading calendar…</p>
          )}
          <p className="mt-2 text-xs text-muted">Greyed days are past, closed or have no visits.</p>
        </div>

        <div className="grid gap-2">
          <b className="text-[13.5px]" id={`${id}-time`}>
            Time
          </b>
          {date && today ? (
            <div role="group" aria-labelledby={`${id}-time`} className="flex flex-wrap gap-2">
              {slotsFor(date, today, slots).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={slot === t}
                  onClick={() => setSlot(t)}
                  className="rounded-full border-[1.5px] border-accent bg-transparent px-3.5 py-2 font-body text-[13px] font-semibold leading-none text-accent tabular-nums aria-pressed:bg-accent aria-pressed:text-accent-ink"
                >
                  {t}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[13.5px] text-muted">Pick a day to see free times.</p>
          )}
        </div>
      </div>

      <div className="grid min-w-0 content-start gap-4">
        <div className="grid gap-[5px] text-[13.5px] font-medium">
          <span id={`${id}-people`}>People</span>
          <div className="flex items-center gap-3.5" role="group" aria-labelledby={`${id}-people`}>
            <button type="button" className={iconBtn} aria-label="Fewer people" disabled={people <= 1} onClick={() => setPeople((n) => n - 1)}>
              −
            </button>
            <b className="min-w-[2ch] text-center font-display text-xl tabular-nums" aria-live="polite">
              {people}
            </b>
            <button type="button" className={iconBtn} aria-label="More people" disabled={people >= 10} onClick={() => setPeople((n) => n + 1)}>
              +
            </button>
          </div>
        </div>
        <fieldset className="m-0 flex flex-wrap gap-4 border-0 p-0 text-sm">
          <legend className="mb-1.5 p-0 text-[13.5px] font-medium">Pickup</legend>
          {PICKUPS.map((x) => (
            <label key={x} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5">
              <input type="radio" name="pickup" value={x} checked={pickup === x} onChange={() => setPickup(x)} className="size-[18px] accent-accent" /> {x}
            </label>
          ))}
        </fieldset>
        <div className="grid gap-3">
          <b className="text-[13.5px]">Your details</b>
          <TextField id={`${id}-name`} name="name" label="Name" autoComplete="name" />
          <TextField id={`${id}-mobile`} name="mobile" label="Mobile" inputMode="numeric" placeholder="10-digit Indian number" autoComplete="tel-national" />
        </div>
        {error && (
          <p role="alert" className="text-[13px] text-st-sold">
            {error}
          </p>
        )}
        <Honeypot />
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Request visit"}
        </Button>
      </div>
    </form>
  );
}

type CalProps = {
  today: string;
  offset: number;
  setOffset: (n: number) => void;
  selected: string;
  slots: VisitSlots;
  onPick: (k: string) => void;
};

/** One month at a time, Monday first; this month and the next two. */
function Calendar({ today, offset, setOffset, selected, slots, onPick }: CalProps) {
  const [ty = 0, tm = 1] = today.split("-").map(Number);
  const first = new Date(ty, tm - 1 + offset, 1);
  const y = first.getFullYear();
  const mo = first.getMonth();
  const startPad = (first.getDay() + 6) % 7;
  const days = new Date(y, mo + 1, 0).getDate();

  return (
    <>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <b aria-live="polite">{first.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</b>
        <span className="flex gap-1">
          <button type="button" className={iconBtn} aria-label="Previous month" disabled={offset <= 0} onClick={() => setOffset(offset - 1)}>
            ‹
          </button>
          <button type="button" className={iconBtn} aria-label="Next month" disabled={offset >= 2} onClick={() => setOffset(offset + 1)}>
            ›
          </button>
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} aria-hidden="true" className="py-1 font-body text-[11px] font-semibold leading-none text-muted">
            {d}
          </span>
        ))}
        {Array.from({ length: startPad }, (_, i) => (
          <span key={`pad${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const k = dayKey(new Date(y, mo, i + 1));
          const open = slotsFor(k, today, slots).length > 0;
          const why = k < today ? "past" : slots.blackout.includes(k) ? "closed" : !open ? "no visits" : "";
          return (
            <button
              key={k}
              type="button"
              disabled={!open}
              aria-pressed={selected === k}
              aria-label={`${formatDay(k)}${why ? `, ${why}` : ""}`}
              onClick={() => onPick(k)}
              className={cn(
                "aspect-square min-w-0 rounded-lg border border-line bg-surface p-0 text-sm text-fg tabular-nums",
                "enabled:hover:border-accent disabled:cursor-default disabled:bg-bg disabled:text-muted disabled:line-through disabled:opacity-45",
                "aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink",
              )}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </>
  );
}
