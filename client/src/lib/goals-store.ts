/**
 * Personal goals persistence.
 * Today: browser localStorage. Later: GET /goals and PUT /goals on FastAPI.
 */
import type { Goal } from "./types";

const STORAGE_KEY = "mindvault.goals";

/** Saved goals, or null if nothing has been saved yet (use the starter goals). */
export async function loadGoals(): Promise<Goal[] | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Goal[]) : null;
  } catch {
    return null;
  }
}

export async function saveGoals(goals: Goal[]): Promise<void> {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

/* ---------- Goal helpers ---------- */

export function goalProgress(goal: Goal): number {
  return goal.target > 0 ? Math.min(1, Math.max(0, goal.current / goal.target)) : 0;
}

export function isGoalDone(goal: Goal): boolean {
  return goal.target > 0 && goal.current >= goal.target;
}

/** "21 of 24 books", or "40%" for percentage goals. */
export function goalProgressLabel(goal: Goal): string {
  if (goal.unit === "%" && goal.target === 100) return `${goal.current}%`;
  return `${goal.current} of ${goal.target}${goal.unit ? ` ${goal.unit}` : ""}`;
}
