/**
 * Ideas inbox persistence.
 * Today: browser localStorage. Later: GET /ideas and PUT /ideas on FastAPI.
 */
import type { Idea } from "./types";

const STORAGE_KEY = "mindvault.ideas";

/** Saved ideas, or null if nothing has been saved yet (use the starter ideas). */
export async function loadIdeas(): Promise<Idea[] | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Idea[]) : null;
  } catch {
    return null;
  }
}

export async function saveIdeas(ideas: Idea[]): Promise<void> {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
}

/** Pinned first, then newest first. */
export function sortIdeas(ideas: Idea[]): Idea[] {
  return [...ideas].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt.localeCompare(a.createdAt),
  );
}
