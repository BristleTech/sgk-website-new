/**
 * BUTTONS: one style everywhere, as in the design.
 *
 * Variants:  primary (green), ghost (green outline), gold,
 *            ghost-light (white outline on photos and green bands)
 * Sizes:     sm, md (default), lg
 *
 * <Button>             a real <button>  (forms, actions)
 * <ButtonLink>         a link to a page on this site
 * <ExternalButtonLink> a link to another site, opens in a new tab
 * buttonClass()        just the classes, for elements that only look like a button
 */

import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "ghost" | "gold" | "ghost-light";
export type ButtonSize = "md" | "sm" | "lg";

const base =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] font-body font-semibold leading-none no-underline " +
  "transition-[transform,box-shadow,background-color,color,border-color,filter] duration-200 " +
  "hover:-translate-y-0.5 active:translate-y-0 active:scale-[.96] active:shadow-[0_2px_6px_rgba(0,0,0,.18)] active:duration-75 " +
  "disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "border-accent bg-accent text-accent-ink hover:shadow-[0_8px_18px_rgba(19,49,12,.22)] hover:brightness-110",
  ghost: "border-accent bg-transparent text-accent hover:bg-accent hover:text-accent-ink hover:shadow-[0_8px_18px_rgba(19,49,12,.22)]",
  gold: "border-gold bg-gold text-gold-ink hover:border-gold-2 hover:bg-gold-2 hover:shadow-[0_8px_18px_rgba(201,143,0,.35)]",
  // Outline button on dark photos and green bands.
  "ghost-light": "border-white/60 bg-transparent text-white hover:border-white hover:bg-white hover:text-brand",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-[7px] text-[13px]",
  md: "px-4 py-[9px] text-sm",
  lg: "px-[26px] py-3 text-base",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type Common = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant, size, className, type = "button", ...rest }: Common & ComponentPropsWithoutRef<"button">) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({ variant, size, className, ...rest }: Common & ComponentPropsWithoutRef<typeof Link>) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

/** A link to another site (WhatsApp, registration portals). Opens in a new tab. */
export function ExternalButtonLink({ variant, size, className, ...rest }: Common & ComponentPropsWithoutRef<"a">) {
  return <a target="_blank" rel="noopener noreferrer" className={buttonClass(variant, size, className)} {...rest} />;
}
