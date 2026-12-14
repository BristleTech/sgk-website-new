"use client";

/**
 * LAND PRICE CALCULATOR: the full cost of a plot (plot cost, stamp duty,
 * registration, development, legal fee and GST), with an optional loan.
 *
 * Left: inputs. Right: donut chart, breakdown and "Get this quote on WhatsApp".
 * Client Component: results update as you type. The rates come from the
 * server (calc settings); nothing is saved (demo).
 */

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { DemoNotice } from "@/components/forms/DemoNotice";
import { SelectField, TextField } from "@/components/forms/Field";
import { SuccessMessage } from "@/components/forms/SuccessMessage";
import { Button, ButtonLink, ExternalButtonLink } from "@/components/ui/Button";
import { defaultDown, downOptions, emi, landCost, usableDown } from "@/lib/calc";
import { cleanMobile, inr, isValidMobile, num, whatsappLink } from "@/lib/format";
import type { CalcSettings } from "@/types/content";
import { Breakdown } from "./Breakdown";
import { Donut } from "./Donut";
import { DownPaymentPicker } from "./DownPaymentPicker";

export type CalcProject = { slug: string; name: string; state: string; fromRate: number | null };

type Props = { projects: CalcProject[]; settings: CalcSettings; whatsapp: string };

const card = "grid min-w-0 gap-3.5 rounded-card border border-line bg-surface p-[18px] text-fg";
const chk = "inline-flex items-center gap-1.5 text-sm [&>input]:size-[18px] [&>input]:accent-accent";

export function LandPriceCalculator({ projects, settings, whatsapp }: Props) {
  const id = useId();
  const first = projects[0];
  const [project, setProject] = useState(first?.slug ?? "custom");
  const [rate, setRate] = useState(String(first?.fromRate ?? 2500));
  const [size, setSize] = useState("1200");
  const [corner, setCorner] = useState(false);
  const [park, setPark] = useState(false);
  const [east, setEast] = useState(false);
  const [customState, setCustomState] = useState(Object.keys(settings.states)[0] ?? "Karnataka");
  const [loanOn, setLoanOn] = useState(false);
  const [down, setDown] = useState(defaultDown(settings.loan));
  const [loanRate, setLoanRate] = useState(String(settings.loan.ratePct));
  const [years, setYears] = useState(String(settings.loan.years));
  const [quote, setQuote] = useState<"" | "ask" | "done">("");
  const [quoteError, setQuoteError] = useState("");

  const p = projects.find((x) => x.slug === project) ?? null;
  // A project's state is fixed; "Custom rate" lets the visitor pick one.
  const state = p ? p.state : customState;
  const charges = settings.states[state] ?? Object.values(settings.states)[0];
  if (!charges) return null;

  const sqft = Math.max(0, Number(size) || 0);
  const r = landCost({ sqft, rate: Math.max(0, Number(rate) || 0), corner, park, east, charges, premiums: settings.premiums });
  const options = downOptions(settings.loan);
  const d = usableDown(options, down, r.plotCost);
  const loanAmt = loanOn ? Math.max(0, r.plotCost - d.value) : 0;
  const monthly = loanOn ? emi(loanAmt, Number(loanRate) || 0, Number(years) || 0) : 0;

  const quoteText = [
    "SGK land price quote",
    p ? p.name : "Custom rate",
    `${sqft} sqft at ${inr(Number(rate) || 0)}/sqft${r.premiumPct ? ` + ${r.premiumPct}% premium` : ""}`,
    ...r.parts.map((x) => `${x.label}: ${inr(x.value)}`),
    `Total: ${inr(r.total)}`,
    ...(loanOn ? [`EMI: ${inr(monthly)}/month for ${years} years at ${loanRate}%`] : []),
  ].join("\n");

  function onQuote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const mobile = cleanMobile(String(new FormData(e.currentTarget).get("mobile") ?? ""));
    if (!isValidMobile(mobile)) return setQuoteError("Enter a 10-digit mobile number.");
    // LATER (Supabase): save a "calculator" lead with this quote.
    setQuoteError("");
    setQuote("done");
  }

  return (
    <div className="grid grid-cols-1 gap-4 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] min-[900px]:items-start">
      {/* ---------- Inputs ---------- */}
      <div className={card}>
        <b>Inputs</b>
        <SelectField
          id={`${id}-project`}
          label="Project"
          value={project}
          onChange={(e) => {
            const next = projects.find((x) => x.slug === e.target.value);
            setProject(e.target.value);
            if (next?.fromRate) setRate(String(next.fromRate));
          }}
        >
          {projects.map((x) => (
            <option key={x.slug} value={x.slug}>
              {x.name}
            </option>
          ))}
          <option value="custom">Custom rate</option>
        </SelectField>
        <TextField id={`${id}-rate`} label="Rate per sqft (₹)" type="number" inputMode="numeric" min={100} step={50} value={rate} onChange={(e) => setRate(e.target.value)} />
        {p && (
          <p className="text-[13.5px] text-muted">
            Want an exact plot? <Link href="/login?next=/tools/land-price">Sign in</Link> to pick one and use its size and rate.
          </p>
        )}
        <TextField id={`${id}-size`} label="Plot size (sqft)" type="number" inputMode="numeric" min={100} step={50} value={size} onChange={(e) => setSize(e.target.value)} />
        <div className="flex flex-wrap gap-x-4 gap-y-2.5">
          <label className={chk}>
            <input type="checkbox" checked={corner} onChange={(e) => setCorner(e.target.checked)} /> Corner (+{settings.premiums.cornerPct}%)
          </label>
          <label className={chk}>
            <input type="checkbox" checked={park} onChange={(e) => setPark(e.target.checked)} /> Park-facing (+{settings.premiums.parkPct}%)
          </label>
          <label className={chk}>
            <input type="checkbox" checked={east} onChange={(e) => setEast(e.target.checked)} /> East-facing (+{settings.premiums.eastPct}%)
          </label>
        </div>
        <SelectField
          id={`${id}-state`}
          label="State"
          value={state}
          disabled={!!p}
          hint={p ? `${p.name} is in ${p.state}.` : undefined}
          onChange={(e) => setCustomState(e.target.value)}
        >
          {Object.keys(settings.states).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </SelectField>
        <label className={chk}>
          <input type="checkbox" checked={loanOn} onChange={(e) => setLoanOn(e.target.checked)} /> Add a loan
        </label>
        {loanOn && (
          <div className="grid grid-cols-3 gap-3 max-[520px]:grid-cols-1">
            <DownPaymentPicker name={`${id}-down`} options={options} value={d.value} disabled={d.disabled} onChange={setDown} />
            <TextField id={`${id}-lrate`} label="Interest rate (% a year)" type="number" min={1} max={20} step={0.05} value={loanRate} onChange={(e) => setLoanRate(e.target.value)} />
            <TextField id={`${id}-years`} label="Tenure (years)" type="number" min={1} max={30} step={1} value={years} onChange={(e) => setYears(e.target.value)} />
          </div>
        )}
      </div>

      {/* ---------- Results ---------- */}
      <div className="grid min-w-0 gap-3.5" aria-live="polite">
        <div className={card}>
          <b>Breakdown</b>
          <div className="grid grid-cols-1 items-center gap-4 min-[560px]:grid-cols-[180px_minmax(0,1fr)]">
            <Donut parts={r.parts} total={r.total} />
            <div className="grid">
              <Breakdown
                rows={[
                  ...r.parts.map((x) => ({ label: x.label, value: inr(x.value), colour: x.colour })),
                  { label: "Total", value: inr(r.total), total: true },
                ]}
              />
              {loanOn && (
                <p className="flex justify-between gap-2.5 border-t border-line py-[7px] text-sm">
                  <span>
                    Loan of {inr(loanAmt)} after {inr(d.value)} down
                  </span>
                  <b className="tabular-nums">EMI {inr(monthly)}/month</b>
                </p>
              )}
            </div>
          </div>
          <p className="text-[13.5px] text-muted tabular-nums">
            {num(sqft)} sqft × {inr(Number(rate) || 0)}
            {r.premiumPct ? ` + ${r.premiumPct}% premium` : ""} · {state}: stamp duty {charges.stampDutyPct}%, registration {charges.registrationPct}%, development{" "}
            {inr(charges.developmentPerSqft)}/sqft, GST {charges.gstPctOnDevelopment}% on development, legal {inr(charges.legalFee)}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2.5 min-[760px]:grid-cols-2">
          <Button variant="gold" disabled={!r.total} onClick={() => setQuote((q) => (q === "done" ? q : "ask"))}>
            Get this quote on WhatsApp
          </Button>
          <ButtonLink href={p ? `/visit?project=${p.slug}` : "/visit"} variant="ghost">
            Book a site visit
          </ButtonLink>
        </div>

        {quote === "ask" && (
          <form className={card} onSubmit={onQuote} noValidate>
            <b>Where should we send it?</b>
            <DemoNotice />
            <TextField
              id={`${id}-qmobile`}
              name="mobile"
              label="Your mobile"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="10-digit Indian number"
              error={quoteError || undefined}
            />
            <TextField id={`${id}-qname`} name="name" label="Name (optional)" autoComplete="name" />
            <Button type="submit">Save and open WhatsApp</Button>
          </form>
        )}
        {quote === "done" && (
          <div className={card}>
            <SuccessMessage title="Quote ready">
              <p>
                <b className="text-fg">Demo only: nothing was saved.</b> Open WhatsApp to send yourself the breakdown.
              </p>
            </SuccessMessage>
            <div className="flex justify-center">
              <ExternalButtonLink href={whatsappLink(whatsapp, quoteText)}>Open WhatsApp with the breakdown</ExternalButtonLink>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
