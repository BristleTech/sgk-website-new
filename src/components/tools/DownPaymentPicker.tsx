/**
 * DOWN PAYMENT CHIPS: pick one of the fixed amounts (₹1 lakh, ₹2 lakh, ...).
 * Amounts equal to or above the price are greyed out. Real radio buttons
 * underneath, so it works with the keyboard and screen readers.
 */

import { cn } from "@/lib/cn";
import { downLabel } from "@/lib/calc";

type Props = { name: string; options: number[]; value: number; disabled: Set<number>; onChange: (v: number) => void };

export function DownPaymentPicker({ name, options, value, disabled, onChange }: Props) {
  return (
    <fieldset className="col-span-full m-0 grid min-w-0 gap-[7px] border-0 p-0">
      <legend className="mb-[7px] p-0 text-[13.5px] font-medium">Down payment</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((x) => {
          const off = disabled.has(x);
          return (
            <label key={x} className={cn("relative", off ? "cursor-not-allowed" : "cursor-pointer")}>
              <input
                type="radio"
                name={name}
                value={x}
                checked={x === value}
                disabled={off}
                onChange={() => onChange(x)}
                className="peer absolute size-px opacity-0"
              />
              <span
                className={cn(
                  "inline-block min-w-[54px] rounded-full border-[1.5px] border-line bg-surface px-3.5 py-[9px] text-center font-body text-[13.5px] font-semibold leading-none text-fg transition-colors",
                  "peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
                  off ? "border-dashed text-muted opacity-40" : "hover:border-accent hover:text-accent",
                )}
              >
                {downLabel(x)}
              </span>
            </label>
          );
        })}
      </div>
      {disabled.size > 0 && <p className="text-[13.5px] text-muted">Amounts equal to or above the price are not available.</p>}
    </fieldset>
  );
}
