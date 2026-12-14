/**
 * AERIAL SCENE ARTWORK (placeholder for a real drone photo)
 *
 * Draws the illustrated background of the layout explorer: sky, clouds, hills
 * with the hill temple, a patchwork of fields, houses and trees, then the
 * layout's ground, roads, boundary wall, park and entrance arch. Also the
 * simple "street view" picture.
 *
 * Ported from the design (pxArt and pxStreet in design/index.html), including
 * its seeded random numbers, so each project always gets the same picture.
 * Returns SVG markup as a string. It is built only from numbers in this file,
 * never from user input, so it is safe to insert as HTML.
 *
 * TO USE A REAL PHOTO: set PANO_IMAGE_URL below to a 2400 × 1000 panorama.
 * The plot outlines will then need tracing over the photo (stored per plot in the database).
 */
import { HORIZON_Y as HY, SCENE_H as H, SCENE_PLOT_COLOURS, SCENE_W as W, scenePoints as q, type SceneProjection } from "./aerial-geometry";

/** A real drone panorama (2400 × 1000) replaces the drawing when set. */
export const PANO_IMAGE_URL = "";
/** A real street-level photo replaces the street drawing when set. */
export const STREET_VIEW_IMAGE_URL = "";

/** Background art for a project's aerial scene. `uid` keeps gradient ids unique when a page shows the scene twice. */
export function aerialArtMarkup(projectId: string, P: SceneProjection, uid = "px"): string {
  let seed = 11 + projectId.charCodeAt(1) * 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let s = `<defs>
    <linearGradient id="${uid}Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a67c2"/><stop offset=".6" stop-color="#7fb3e8"/><stop offset="1" stop-color="#e3edf4"/></linearGradient>
    <linearGradient id="${uid}Haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f0f5" stop-opacity="0"/><stop offset="1" stop-color="#e8f0f5" stop-opacity=".8"/></linearGradient>
    <linearGradient id="${uid}Gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9bb67a"/><stop offset="1" stop-color="#5b8a3a"/></linearGradient>
    <filter id="${uid}Soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <rect width="${W}" height="${HY + 12}" fill="url(#${uid}Sky)"/>`;

  // Clouds
  let cl = "";
  for (let i = 0; i < 11; i++) {
    const cx = r() * W;
    const cy = 40 + r() * 230;
    const w = 110 + r() * 240;
    cl += `<g opacity="${(0.75 + r() * 0.25).toFixed(2)}">${Array.from(
      { length: 5 },
      (_, k) =>
        `<ellipse cx="${(cx + (k - 2) * w * 0.28 + r() * 20).toFixed(0)}" cy="${(cy - (k % 2) * w * 0.09 + r() * 10).toFixed(0)}" rx="${(w * (0.22 + r() * 0.14)).toFixed(0)}" ry="${(w * (0.1 + r() * 0.07)).toFixed(0)}" fill="#fff"/>`,
    ).join("")}</g>`;
  }
  s += `<g class="px-cloud" filter="url(#${uid}Soft)">${cl}</g>`;

  // Far hills, then near hills with the temple peak
  const ridge = (base: number, amp: number, step: number, extra?: (x: number) => number) => {
    let d = `M0 ${HY + 5}`;
    for (let x = 0; x <= W; x += step) {
      let y = base - amp * (0.5 + 0.5 * Math.sin(x / 260 + (seed % 7))) - r() * amp * 0.35;
      if (extra) y = Math.min(y, extra(x));
      d += ` L${x} ${y.toFixed(0)}`;
    }
    return d + ` L${W} ${HY + 5} Z`;
  };
  s += `<path d="${ridge(372, 70, 60)}" fill="#8da3bb"/>`;
  s += `<path d="${ridge(404, 38, 40, (x) => 335 + Math.abs(x - 1776) * 0.55)}" fill="#5f7867"/>`;
  s += `<g transform="translate(1776 333)"><path d="M-9 4 L-9 -8 L-5 -8 L-5 -14 L0 -24 L5 -14 L5 -8 L9 -8 L9 4Z" fill="#f4d6a0"/><path d="M-2 -24 L0 -31 L2 -24Z" fill="#d07a1c"/></g>`;
  s += `<rect y="300" width="${W}" height="${HY - 290}" fill="url(#${uid}Haze)"/>`;

  // Ground and a patchwork of fields converging on the horizon
  s += `<rect y="${HY}" width="${W}" height="${H - HY}" fill="url(#${uid}Gnd)"/>`;
  const fc = ["#86ad5c", "#9cbf6a", "#6f9a48", "#b4693c", "#c99a5b", "#7fa653", "#a9c27a", "#5e8b3c", "#94b464"];
  const bands = [HY, 428, 438, 452, 470, 494, 526, 568, 622, 700, 800];
  const vx = W / 2;
  const vy = HY - 40;
  const at = (xb: number, y: number) => vx + ((xb - vx) * (y - vy)) / (H - vy);
  for (let b = 0; b < bands.length - 1; b++) {
    const ya = bands[b] ?? 0;
    const yb = bands[b + 1] ?? 0;
    let xb = -2600;
    while (xb < 5000) {
      const w = 160 + r() * 380;
      const xa2 = xb + w;
      const c = fc[Math.floor(r() * fc.length)];
      s += `<polygon points="${q([
        [at(xb, ya), ya],
        [at(xa2, ya), ya],
        [at(xa2, yb), yb],
        [at(xb, yb), yb],
      ])}" fill="${c}" stroke="#6a8f46" stroke-width="${(0.4 + (yb - HY) / 140).toFixed(1)}" stroke-opacity=".5"/>`;
      xb = xa2;
    }
  }

  // Houses and tree clumps, smaller toward the horizon
  for (let i = 0; i < 26; i++) {
    const y = HY + 8 + Math.pow(r(), 1.5) * 150;
    const sc = (y - HY + 25) / 160;
    const x = r() * W;
    const w = 16 * sc;
    const h = 10 * sc;
    s += `<rect x="${x.toFixed(0)}" y="${(y - h).toFixed(0)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${r() < 0.5 ? "#eef1f4" : "#dfe5ec"}"/><rect x="${(x - 1).toFixed(0)}" y="${(y - h - 3 * sc).toFixed(0)}" width="${(w + 2).toFixed(1)}" height="${(3 * sc).toFixed(1)}" fill="${r() < 0.5 ? "#c0573a" : "#3b6fb3"}"/>`;
  }
  const greens = ["#2f5d1e", "#3b6e26", "#24501a", "#477a2c", "#2c6a33"];
  for (let i = 0; i < 170; i++) {
    const y = HY + 6 + Math.pow(r(), 1.3) * 330;
    const sc = (y - HY + 20) / 300;
    const x = r() * W;
    const n = 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      s += `<circle cx="${(x + (r() - 0.5) * 46 * sc).toFixed(0)}" cy="${(y + (r() - 0.5) * 12 * sc).toFixed(0)}" r="${((5 + r() * 9) * sc + 0.8).toFixed(1)}" fill="${greens[Math.floor(r() * greens.length)]}"/>`;
    }
  }

  // The layout: ground pad, roads, boundary wall, park with a pond, entrance arch
  const R = (xa: number, xb: number, za: number, zb: number) => q(P.rect(xa, xb, za, zb));
  s += `<polygon points="${R(P.x0, P.x1, P.z0, P.z1)}" fill="#d9d2bf"/>`;
  const roads: [number, number, number, number][] = [
    [-18.1, 14.1, -0.9, 0.9],
    [-18.1, 14.1, -7.6, -6.4],
    [-18.1, 14.1, 6.4, 7.6],
    [-18.1, -16.9, -7.6, 7.6],
    [12.9, 14.1, -7.6, 7.6],
    [-2.9, -1.1, 7.6, P.z1],
  ];
  for (const rd of roads) s += `<polygon points="${R(...rd)}" fill="#f1eee6"/>`;
  const wall = [P.pt(P.x0, P.z1), P.pt(P.x0, P.z0), P.pt(P.x1, P.z0), P.pt(P.x1, P.z1)];
  s += `<polyline points="${q(wall)}" fill="none" stroke="#9c9789" stroke-width="12" stroke-linejoin="round"/><polyline points="${q(wall)}" fill="none" stroke="#f4f2ec" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<polygon points="${R(14.6, 19.4, -6.6, 6.6)}" fill="#76b65a"/><polygon points="${R(15.4, 18.6, -4.6, -0.8)}" fill="#68c2e2" stroke="#fff" stroke-width="3"/>`;
  const trees: [number, number][] = [
    [15, -5.8],
    [19, -5.8],
    [15.2, 1],
    [18.8, 1.4],
    [16.2, 3.4],
    [18, 4.6],
    [15.1, 5.8],
    [19, 6],
  ];
  for (const [x, z] of trees) {
    const c = P.pt(x, z);
    s += `<circle cx="${c[0].toFixed(0)}" cy="${(c[1] - 10 / c[2]).toFixed(0)}" r="${(16 / c[2]).toFixed(1)}" fill="#2f6b24"/>`;
  }
  const a = P.pt(-3.4, P.z1);
  const b = P.pt(-0.6, P.z1);
  s += `<rect x="${(a[0] - 6).toFixed(0)}" y="${(a[1] - 58).toFixed(0)}" width="12" height="58" fill="#efe9dc"/><rect x="${(b[0] - 6).toFixed(0)}" y="${(b[1] - 58).toFixed(0)}" width="12" height="58" fill="#efe9dc"/><rect x="${(a[0] - 12).toFixed(0)}" y="${(a[1] - 70).toFixed(0)}" width="${(b[0] - a[0] + 24).toFixed(0)}" height="16" rx="4" fill="#c98f00"/>`;
  return s;
}

/** The street-level picture: a road between rows of plots, lamp posts and hills. viewBox 0 0 1200 700. */
export function streetArtMarkup(): string {
  const P = (X: number, D: number) => (600 + (X * 160) / D).toFixed(0) + "," + (330 + 300 / D).toFixed(0);
  const quad = (a: number, b: number, c: number, d: number) => `${P(a, c)} ${P(b, c)} ${P(b, d)} ${P(a, d)}`;
  const green = SCENE_PLOT_COLOURS.available[0];
  let o = `<defs><linearGradient id="svSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b78cf"/><stop offset="1" stop-color="#dce9f3"/></linearGradient></defs>
    <rect width="1200" height="330" fill="url(#svSky)"/><path d="M0 330 L0 270 L180 230 L330 262 L520 214 L700 258 L880 226 L1040 262 L1200 236 L1200 330Z" fill="#6e8676"/>
    <rect y="330" width="1200" height="370" fill="#7fa653"/>`;
  o += `<polygon points="${quad(-2.2, 2.2, 0.8, 80)}" fill="#e9e5da"/><polygon points="${quad(-2.6, -2.2, 0.8, 80)}" fill="#fff"/><polygon points="${quad(2.2, 2.6, 0.8, 80)}" fill="#fff"/>`;
  for (let D = 1; D < 30; D *= 1.32) {
    const sw = (3 / D + 0.4).toFixed(1);
    o += `<polygon points="${quad(-9, -2.9, D, D * 1.27)}" fill="${green}" fill-opacity=".7" stroke="#fff" stroke-width="${sw}"/><polygon points="${quad(2.9, 9, D, D * 1.27)}" fill="${green}" fill-opacity=".7" stroke="#fff" stroke-width="${sw}"/>`;
  }
  for (let D = 1.4; D < 30; D *= 1.8) {
    for (const X of [-2.8, 2.8]) {
      const [bx, by] = P(X, D).split(",");
      const t = 330 + (300 - 1.6 * 160) / D;
      o += `<line x1="${bx}" y1="${by}" x2="${bx}" y2="${t.toFixed(0)}" stroke="#59605a" stroke-width="${(6 / D + 1).toFixed(1)}"/><circle cx="${bx}" cy="${t.toFixed(0)}" r="${(7 / D + 1).toFixed(1)}" fill="#f2c14e"/>`;
    }
  }
  return o;
}
