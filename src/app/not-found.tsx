/**
 * 404 PAGE: shown for any address that has no page.
 * Pages from later build stages also land here until they are built.
 */

import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="grid gap-7 pb-14 pt-7">
      <div className="grid gap-2.5">
        <h1 className="heading-bar text-accent">Page not found</h1>
        <p className="max-w-[65ch] text-base text-muted">
          This page doesn&apos;t exist, or it hasn&apos;t been built yet.
        </p>
      </div>
      <Link href="/" className={buttonClass("primary", "md", "w-max")}>
        Go home
      </Link>
    </Container>
  );
}
