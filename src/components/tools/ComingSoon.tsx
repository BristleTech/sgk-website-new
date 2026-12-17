/**
 * COMING SOON: the gold "🔒 … is coming soon" box shown in place of a price
 * tool that isn't open yet. The tools themselves (LandPriceCalculator,
 * PincodeLookup, EmiCalculator) are kept in this folder; to launch one, put
 * it back on its page in app/(site)/tools/ instead of this box.
 */

import { ButtonLink } from "@/components/ui/Button";

export function ComingSoon({ what, text }: { what: string; text: string }) {
  return (
    <div className="grid gap-2.5 rounded-card border-[1.5px] border-lock bg-lock-soft p-[18px] text-fg">
      <b className="text-lock">🔒 The {what} is coming soon</b>
      <p className="text-[13.5px] text-muted">{text} Until then, our team is happy to help you with prices and costs.</p>
      <ButtonLink href="/contact" variant="gold" className="w-max">
        Talk to our team
      </ButtonLink>
    </div>
  );
}
