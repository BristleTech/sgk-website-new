/** 404 inside the staff area (an unknown /admin/... address). */
import { ButtonLink } from "@/components/ui/Button";

export default function AdminNotFound() {
  return (
    <div className="grid gap-3">
      <h1>Page not found</h1>
      <p className="text-muted">There is no admin page at this address.</p>
      <ButtonLink href="/admin" className="w-max">
        Dashboard
      </ButtonLink>
    </div>
  );
}
