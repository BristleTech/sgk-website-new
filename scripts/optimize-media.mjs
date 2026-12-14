// Makes web-ready copies of the design media in public/img.
// The originals in design/img are never changed.
//
//   npm run media            only files that are missing in public/img
//   npm run media -- --force  rebuild every file
//
// JPEG: mozjpeg, quality 78, longest side at most 1920 px.
// PNG:  max compression with an 8-bit palette (logos, signature, favicon).
// MP4:  H.264, CRF 31, at most 960 px wide, no audio, "faststart" so it begins playing before it has fully downloaded.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "design", "img");
const out = join(root, "public", "img");
const force = process.argv.includes("--force");

mkdirSync(out, { recursive: true });

const kb = (n) => `${Math.round(n / 1024)} KB`;
let before = 0;
let after = 0;

for (const name of readdirSync(src)) {
  const from = join(src, name);
  const to = join(out, name);
  if (!force && existsSync(to)) continue;
  const ext = extname(name).toLowerCase();

  if (ext === ".jpg" || ext === ".jpeg") {
    await sharp(from)
      .rotate()
      .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true, progressive: true })
      .toFile(to);
  } else if (ext === ".png") {
    await sharp(from).png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 }).toFile(to);
  } else if (ext === ".mp4") {
    if (!ffmpegPath) throw new Error("ffmpeg-static has no binary for this platform");
    const r = spawnSync(
      ffmpegPath,
      ["-y", "-loglevel", "error", "-i", from, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "31",
        "-vf", "scale='min(960,iw)':-2", "-pix_fmt", "yuv420p", "-movflags", "+faststart", to],
      { stdio: "inherit" },
    );
    if (r.status !== 0) throw new Error(`ffmpeg failed for ${name}`);
  } else {
    copyFileSync(from, to);
  }

  // Keep the original if it is already smaller than the "optimised" copy.
  if (statSync(to).size > statSync(from).size) copyFileSync(from, to);

  before += statSync(from).size;
  after += statSync(to).size;
  console.log(`${name.padEnd(32)} ${kb(statSync(from).size).padStart(9)} -> ${kb(statSync(to).size).padStart(9)}`);
}

if (before) console.log(`\nTotal ${kb(before)} -> ${kb(after)}`);
else console.log("Nothing to do: public/img is up to date (use --force to rebuild).");
