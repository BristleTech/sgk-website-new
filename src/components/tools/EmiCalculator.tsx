"use client";

/**
 * EMI CALCULATOR: monthly payment on a plot loan. Each number has a box and
 * a slider that move together. Client Component: results update as you type.
 */

import { useId, useState } from "react";
import { TextField } from "@/components/forms/Field";
import { ButtonLink } from "@/components/ui/Button";
import { defaultDown, downOptions, emi, usableDown } from "@/lib/calc";
import { inr } from "@/lib/format";
import type { CalcSettings } from "@/types/content";
import { Breakdown } from "./Breakdown";
import { DownPaymentPicker } from "./DownPaymentPicker";

const card = "grid min-w-0 gap-3.5 rounded-card border border-line bg-surface p-[18px] text-fg";
const slider = "w-full accent-accent";

export function EmiCalculator({ loan }: { loan: CalcSettings["loan"] }) {
  const id = useId();
  const [price, setPrice] = useState("2500000");
  const [down, setDown] = useState(defaultDown(loan));
  const [rate, setRate] = useState(String(loan.ratePct));
  const [years, setYears] = useState(String(loan.years));

  const priceN = Math.max(0, Number(price) || 0);
  const options = downOptions(loan);
  const d = usableDown(options, down, priceN);
  const P = Math.max(0, priceN - d.value);
  const rateN = Math.max(0, Number(rate) || 0);
  const yrs = Math.max(0, Number(years) || 0);
  const monthly = emi(P, rateN, yrs);
  const totalPay = monthly * yrs * 12;
  const interest = Math.max(0, totalPay - P);
  const pPct = totalPay ? (P / totalPay) * 100 : 100;

  return (
    <div className="grid grid-cols-1 gap-4 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] min-[900px]:items-start">
      <div className={card}>
        <TextField id={`${id}-amt`} label="Plot price (₹)" type="number" inputMode="numeric" min={0} step={50000} value={price} onChange={(e) => setPrice(e.target.value)} />
        <input type="range" className={slider} min={100000} max={20000000} step={50000} value={priceN} onChange={(e) => setPrice(e.target.value)} aria-label="Plot price slider" />
        <DownPaymentPicker name={`${id}-down`} options={options} value={d.value} disabled={d.disabled} onChange={setDown} />
        <TextField id={`${id}-rate`} label="Interest rate (% a year)" type="number" min={0} max={20} step={0.05} value={rate} onChange={(e) => setRate(e.target.value)} />
        <input type="range" className={slider} min={5} max={15} step={0.05} value={rateN} onChange={(e) => setRate(e.target.value)} aria-label="Interest rate slider" />
        <TextField id={`${id}-years`} label="Tenure (years)" type="number" min={1} max={30} step={1} value={years} onChange={(e) => setYears(e.target.value)} />
        <input type="range" className={slider} min={1} max={30} step={1} value={yrs} onChange={(e) => setYears(e.target.value)} aria-label="Tenure slider" />
      </div>

      <div className="grid min-w-0 gap-3.5">
        <div className={card} aria-live="polite">
          <div className="grid gap-1.5">
            <small className="text-[13px] text-muted">Monthly EMI</small>
            <b className="font-display text-[34px] font-bold leading-[1.1] text-accent tabular-nums">{monthly ? inr(monthly) : "—"}</b>
          </div>
          <div
            className="flex h-3.5 overflow-hidden rounded-md"
            role="img"
            aria-label={`Principal ${pPct.toFixed(0)} percent, interest ${(100 - pPct).toFixed(0)} percent`}
          >
            <span className="bg-accent" style={{ width: `${pPct}%` }} />
            <span className="bg-gold" style={{ width: `${100 - pPct}%` }} />
          </div>
          <Breakdown
            rows={[
              { label: "Principal", value: inr(P), colour: "var(--accent)" },
              { label: "Total interest", value: inr(interest), colour: "var(--gold)" },
              { label: "Total you pay", value: inr(totalPay), total: true },
            ]}
          />
          <p className="text-[13.5px] text-muted tabular-nums">
            Loan {inr(P)} after a down payment of {inr(d.value)} · {yrs * 12} monthly payments at {rateN}% a year.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2.5 min-[760px]:grid-cols-2">
          <ButtonLink href="/tools/land-price" variant="ghost">
            Price a plot first
          </ButtonLink>
          <ButtonLink href="/visit">Book a site visit</ButtonLink>
        </div>
      </div>
    </div>
  );
}
