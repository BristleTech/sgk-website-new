/**
 * PLOT POSITIONS for the drawn layout plans (sample grid).
 * Real projects will store each plot's outline in the database later.
 */

export type Point = [x: number, y: number];

export function plotPosition(index: number): { x: number; z: number } {
  const row = Math.floor(index / 10);
  const col = index % 10;
  const rows = [-4.7, -1.5, 1.5, 4.7];
  return { x: (col - 4.5) * 2.7 - 2, z: (rows[row % 4] ?? 0) + (row >= 2 ? 0.3 : -0.3) };
}

export function plotPolygon(index: number): Point[] {
  const { x, z } = plotPosition(index);
  return [
    [x - 1.22, z - 1.45],
    [x + 1.23, z - 1.45],
    [x + 1.23, z + 1.45],
    [x - 1.22, z + 1.45],
  ];
}

/** SVG "points" attribute: scale by s, then move by (ox, oy). */
export const toPoints = (pts: Point[], s: number, ox = 0, oy = 0): string =>
  pts.map(([x, y]) => `${(ox + x * s).toFixed(1)},${(oy + y * s).toFixed(1)}`).join(" ");
