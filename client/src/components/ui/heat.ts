/**
 * Shared colour scale for "how many notes on a day", used by the Timeline heat map and the Home week rings.
 * 0 grey · 1–3 yellow · 4–7 green · 8–12 orange · 13+ red.
 */
export const HEAT_LEVELS = [
  { label: "No notes", bg: "bg-heat-0", stroke: "", fill: 0 },
  { label: "1–3 notes", bg: "bg-yellow-500", stroke: "stroke-yellow-500", fill: 0.25 },
  { label: "4–7 notes", bg: "bg-green-500", stroke: "stroke-green-500", fill: 0.5 },
  { label: "8–12 notes", bg: "bg-orange-500", stroke: "stroke-orange-500", fill: 0.75 },
  { label: "13+ notes", bg: "bg-red-500", stroke: "stroke-red-500", fill: 1 },
] as const;

export type HeatLevel = 0 | 1 | 2 | 3 | 4;

/** Heat-map square classes by level. */
export const HEAT_CLASS = HEAT_LEVELS.map((l) => l.bg);

export function heatLevel(count: number): HeatLevel {
  if (count <= 0) return 0;
  if (count <= 3) return 1;
  if (count <= 7) return 2;
  if (count <= 12) return 3;
  return 4;
}
