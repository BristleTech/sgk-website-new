/**
 * POST /admin/upload: one picture from the Media tab (form field "file").
 * Staff with Media: edit only. Returns { ok, src } or { ok: false, error }.
 * Same-site only: the request's Origin must be this site.
 */
import { NextResponse, type NextRequest } from "next/server";
import { logAudit } from "@/modules/admin/audit";
import { authorize } from "@/modules/auth/session";
import { getDb } from "@/db";
import { MAX_UPLOAD_BYTES, saveUpload, sniff } from "@/lib/uploads";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail("This upload must come from the admin page.", 403);

  const auth = await authorize("media", "edit");
  if (!auth.ok) return fail(auth.error, 403);

  const size = Number(request.headers.get("content-length") ?? 0);
  if (size > MAX_UPLOAD_BYTES + 64 * 1024) return fail("That picture is too big. Use one under 8 MB.", 413);

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return fail("The upload didn't arrive. Try again.");
  }
  if (!file || typeof file === "string") return fail("Choose a picture first.");
  if (file.size > MAX_UPLOAD_BYTES) return fail("That picture is too big. Use one under 8 MB.", 413);
  if (file.size === 0) return fail("That file is empty.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) return fail("Use a JPG, PNG or WebP picture.");
  const src = await saveUpload(bytes, ext);

  const db = getDb();
  if (db) await logAudit(db, auth.session.userId, "media", src, `Uploaded a picture (${Math.round(file.size / 1024)} KB)`);
  return NextResponse.json({ ok: true, src });
}
