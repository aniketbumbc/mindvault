/**
 * Ideas inbox, saved one idea at a time on the API (/ideas).
 */
import { apiFetch } from "./api";
import type { Idea, IdeaStatus } from "./types";

/** What can change on an idea: everything except id and timestamps. */
export type IdeaInput = Pick<Idea, "text" | "tags" | "status" | "pinned">;

interface IdeaOut {
  id: string;
  text: string;
  tags: string[];
  status: IdeaStatus;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

function toIdea(i: IdeaOut): Idea {
  return {
    id: i.id,
    text: i.text,
    tags: i.tags,
    status: i.status,
    pinned: i.pinned,
    createdAt: i.created_at,
    updatedAt: i.updated_at,
  };
}

function toBody(i: IdeaInput) {
  return { text: i.text, tags: i.tags, status: i.status, pinned: Boolean(i.pinned) };
}

/** All ideas, pinned first, then newest first. */
export async function loadIdeas(): Promise<Idea[]> {
  return (await apiFetch<IdeaOut[]>("/ideas")).map(toIdea);
}

export async function createIdea(input: IdeaInput): Promise<Idea> {
  return toIdea(await apiFetch<IdeaOut>("/ideas", { method: "POST", body: toBody(input) }));
}

export async function updateIdea(id: string, input: IdeaInput): Promise<Idea> {
  return toIdea(await apiFetch<IdeaOut>(`/ideas/${id}`, { method: "PUT", body: toBody(input) }));
}

export async function deleteIdea(id: string): Promise<void> {
  await apiFetch(`/ideas/${id}`, { method: "DELETE" });
}

/** Pinned first, then newest first. */
export function sortIdeas(ideas: Idea[]): Idea[] {
  return [...ideas].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt.localeCompare(a.createdAt),
  );
}
