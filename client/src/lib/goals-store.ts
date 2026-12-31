/**
 * Personal goals, saved one at a time on the API (/goals).
 */
import { apiFetch } from "./api";
import type { Goal } from "./types";

/** What can be saved: everything except id and timestamps. */
export type GoalInput = Pick<Goal, "title" | "done">;

interface GoalOut {
  id: string;
  title: string;
  done: boolean;
  created_at: string;
  updated_at: string;
}

function toGoal(g: GoalOut): Goal {
  return { id: g.id, title: g.title, done: g.done, createdAt: g.created_at, updatedAt: g.updated_at };
}

function toBody(g: GoalInput) {
  return { title: g.title, done: g.done };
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
