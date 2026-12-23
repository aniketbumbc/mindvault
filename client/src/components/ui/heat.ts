/** Shared colour scale for "how many notes on a day" (workspace accent at increasing strength). */
export const HEAT_CLASS = ["bg-heat-0", "bg-accent/30", "bg-accent/60", "bg-accent"] as const;

export function heatLevel(count: number): 0 | 1 | 2 | 3 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  return 3;
}
