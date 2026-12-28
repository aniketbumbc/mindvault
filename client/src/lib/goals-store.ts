/**
 * Personal goals, saved one at a time on the API (/goals).
 */
import { apiFetch } from "./api";
import type { Goal } from "./types";

/** What the Goals form edits: everything except id and timestamps. */
export type GoalInput = Pick<Goal, "title" | "current" | "target" | "unit" | "dueDate">;

interface GoalOut {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

function toGoal(g: GoalOut): Goal {
  return {
    id: g.id,
    title: g.title,
    current: g.current,
    target: g.target,
    unit: g.unit,
    dueDate: g.due_date ?? undefined,
    createdAt: g.created_at,
    updatedAt: g.updated_at,
  };
}

function toBody(g: GoalInput) {
  return { title: g.title, current: g.current, target: g.target, unit: g.unit, due_date: g.dueDate ?? null };
}

/** All goals, oldest first. */
export async function loadGoals(): Promise<Goal[]> {
  return (await apiFetch<GoalOut[]>("/goals")).map(toGoal);
}

export async function createGoal(input: GoalInput): Promise<Goal> {
  return toGoal(await apiFetch<GoalOut>("/goals", { method: "POST", body: toBody(input) }));
}

export async function updateGoal(id: string, input: GoalInput): Promise<Goal> {
  return toGoal(await apiFetch<GoalOut>(`/goals/${id}`, { method: "PUT", body: toBody(input) }));
}

export async function deleteGoal(id: string): Promise<void> {
  await apiFetch(`/goals/${id}`, { method: "DELETE" });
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
