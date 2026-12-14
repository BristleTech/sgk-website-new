/**
 * AERIAL SCENE GEOMETRY
 *
 * The layout explorer and the project page show a layout "from the air", seen
 * from the entrance side: near plots are big at the bottom, far plots small
 * toward the horizon. This file turns flat layout positions (from
 * layout-geometry.ts) into points on that 2400 × 1000 picture.
 *
 * Pure maths, no React: safe to use on the server and in the browser.
 * Ported from the design (pxProj in design/index.html) so plots land in the
 * same places.
 */
import { plotPolygon, type Point } from "./layout-geometry";
import type { PlotStatus } from "@/types/content";

/** Size of the scene picture, and the height of the horizon line. */
export const SCENE_W = 2400;
export const SCENE_H = 1000;
export const HORIZON_Y = 420;

/** Plot colours in the aerial scene: [tile fill, number badge]. Brighter than the site theme so they read on a photo. */
export const SCENE_PLOT_COLOURS: Record<PlotStatus, [fill: string, badge: string]> = {
  available: ["#2e9e4f", "#17652f"],
  hold: ["#f0a500", "#8f5d00"],
  booked: ["#2f6fd6", "#1b4596"],
  sold: ["#d6332a", "#8e1a14"],
};

/** A point in the scene: x, y in pixels, and d = how far away (1 = nearest; bigger = smaller on screen). */
export type ScenePoint = [x: number, y: number, depth: number];

export type SceneProjection = {
  /** Layout bounds (in layout units), padded around the plots. */
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  pt: (x: number, z: number) => ScenePoint;
  poly: (pts: Point[]) => ScenePoint[];
  rect: (xa: number, xb: number, za: number, zb: number) => ScenePoint[];
};

/** Builds the perspective projection for a layout with plotCount plots. */
export function makeProjection(plotCount: number): SceneProjection {
  // Start from the sample layout's outline and grow it to fit every plot.
  let x0 = -18.6;
  let x1 = 20;
  let z0 = -8;
  let z1 = 8.5;
  for (let i = 0; i < plotCount; i++) {
    for (const [a, b] of plotPolygon(i)) {
      x0 = Math.min(x0, a - 1);
      x1 = Math.max(x1, a + 1);
      z0 = Math.min(z0, b - 1);
      z1 = Math.max(z1, b + 1);
    }
  }
  const k = 1.435 / (z1 - z0); // how quickly things shrink with distance
  const cx = (x0 + x1) / 2;
  const F = 2500 / (x1 - x0); // scale so the layout fills the width
  const pt = (x: number, z: number): ScenePoint => {
    const d = 1 + (z1 - z) * k;
    return [SCENE_W / 2 + (F * (x - cx)) / d, HORIZON_Y + 560 / d, d];
  };
  return {
    x0,
    x1,
    z0,
    z1,
    pt,
    poly: (pts) => pts.map(([x, z]) => pt(x, z)),
    rect: (xa, xb, za, zb) => [pt(xa, za), pt(xb, za), pt(xb, zb), pt(xa, zb)],
  };
}

/** SVG "points" attribute from scene points. */
export const scenePoints = (pts: (ScenePoint | Point)[]): string => pts.map((a) => `${a[0].toFixed(1)},${a[1].toFixed(1)}`).join(" ");

/** Centre of plot i in the scene, and the radius of its number badge (smaller when far away). */
export function plotBadge(P: SceneProjection, index: number): { cx: number; cy: number; r: number } {
  const poly = plotPolygon(index);
  const mx = poly.reduce((s, q) => s + q[0], 0) / poly.length;
  const mz = poly.reduce((s, q) => s + q[1], 0) / poly.length;
  const [cx, cy, d] = P.pt(mx, mz);
  return { cx, cy, r: Math.max(11, 28 / d) };
}
