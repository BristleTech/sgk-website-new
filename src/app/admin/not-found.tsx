/** 404 inside the staff area (an unknown /admin/... address), in the design's look. */
import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="gate">
      <h1>Page not found</h1>
      <p className="meta">There is no admin page at this address.</p>
      <Link className="btn" style={{ width: "max-content" }} href="/admin">
        Dashboard
      </Link>
    </div>
  );
}
