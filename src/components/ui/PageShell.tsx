/**
 * PAGE SHELL: the standard inner page: centred column, 28 px above,
 * 56 px below, 28 px between blocks (design ".wrap.page").
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return <Container className={cn("grid gap-7 pb-14 pt-7", className)}>{children}</Container>;
}
