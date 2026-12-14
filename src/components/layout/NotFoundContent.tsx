/** The "Page not found" message, shared by the 404 pages. */
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function NotFoundContent() {
  return (
    <Container className="grid gap-7 pb-14 pt-7">
      <div className="grid gap-2.5">
        <h1 className="heading-bar text-accent">Page not found</h1>
        <p className="max-w-[65ch] text-base text-muted">This page doesn&apos;t exist, or it has moved.</p>
      </div>
      <Link href="/" className={buttonClass("primary", "md", "w-max")}>
        Go home
      </Link>
    </Container>
  );
}
