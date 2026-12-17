/**
 * UPLOADED PICTURES (server only).
 *
 * Staff upload photos for project galleries (Admin > Project > Media). Files
 * are kept in UPLOAD_DIR (default: the "uploads" folder next to the app) and
 * served at /media/<name> by src/app/media/[name]/route.ts. Back this folder
 * up with the database: the database only stores the /media/... paths.
 *
 * Only JPEG, PNG and WebP are accepted, checked by the file's first bytes
 * (not its name). Each file gets a new random name, so an upload can never
 * replace another file or choose where it lands.
 *
 * The turbopackIgnore comments tell the build these paths are read at run
 * time only, so it doesn't copy the whole project into the server bundle.
 */
import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

export const UPLOAD_DIR = process.env.UPLOAD_DIR?.trim() || path.join(process.cwd(), "uploads");
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
/** Names this app gives files: 24 hex characters and a known extension. */
export const UPLOAD_NAME = /^[a-f0-9]{24}\.(jpg|png|webp)$/;

const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
export type UploadExt = keyof typeof TYPES;
export const contentType = (ext: UploadExt) => TYPES[ext];

/** The picture type from its first bytes, or null when it isn't one we accept. */
export function sniff(b: Uint8Array): UploadExt | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "png";
  if (b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === "RIFF" && String.fromCharCode(...b.subarray(8, 12)) === "WEBP") return "webp";
  return null;
}

/** Saves a checked picture and returns its public path (/media/<name>). */
export async function saveUpload(bytes: Uint8Array, ext: UploadExt): Promise<string> {
  await mkdir(/*turbopackIgnore: true*/ UPLOAD_DIR, { recursive: true });
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  await writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), bytes, { flag: "wx" });
  return `/media/${name}`;
}

/** Reads an uploaded picture by name, or null when there is no such file. */
export async function readUpload(name: string): Promise<{ bytes: Buffer; ext: UploadExt } | null> {
  if (!UPLOAD_NAME.test(name)) return null;
  try {
    return { bytes: await readFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name)), ext: name.split(".").pop() as UploadExt };
  } catch {
    return null;
  }
}

/** Every uploaded picture, newest first, as /media/... paths. */
export async function listUploads(limit = 200): Promise<string[]> {
  try {
    const names = (await readdir(/*turbopackIgnore: true*/ UPLOAD_DIR)).filter((n) => UPLOAD_NAME.test(n));
    const withTime = await Promise.all(names.map(async (n) => ({ n, t: (await stat(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, n))).mtimeMs })));
    return withTime
      .sort((a, b) => b.t - a.t)
      .slice(0, limit)
      .map((x) => `/media/${x.n}`);
  } catch {
    return [];
  }
}

/** The pictures that ship with the website (public/img), as /img/... paths. */
export async function listSitePictures(): Promise<string[]> {
  try {
    const dir = path.join(process.cwd(), "public", "img");
    return (await readdir(/*turbopackIgnore: true*/ dir))
      .filter((n) => /\.(jpe?g|png|webp)$/i.test(n) && !/^(logo|favicon)/i.test(n))
      .sort()
      .map((n) => `/img/${n}`);
  } catch {
    return [];
  }
}
