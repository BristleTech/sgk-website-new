/**
 * PLOT STATUS MOVES (from the design): which status a plot may move to next.
 *   available → hold → available or sold
 * Roles that may only change status (Sales) must follow these. Roles with
 * full plot editing (Super admin) may set any status, to fix mistakes.
 */
import type { PlotStatus } from "@/types/content";

export const STATUS_MOVES: Record<PlotStatus, PlotStatus[]> = {
  available: ["hold"],
  hold: ["available", "sold"],
  sold: [],
};

export const canMoveStatus = (from: string, to: string): boolean => (STATUS_MOVES[from as PlotStatus] ?? []).includes(to as PlotStatus);
