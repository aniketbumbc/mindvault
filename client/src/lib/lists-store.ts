/**
 * Personal lists (To buy, To watch, …) and their items, saved one change at a time
 * on the API (/lists).
 */
import { apiFetch } from "./api";
import type { ListItem, PersonalList } from "./types";

interface ListItemOut {
  id: string;
  text: string;
  done: boolean;
  created_at: string;
}

interface ListOut {
  id: string;
  name: string;
  items: ListItemOut[];
  created_at: string;
  updated_at: string;
}

function toItem(i: ListItemOut): ListItem {
  return { id: i.id, text: i.text, done: i.done };
}

function toList(l: ListOut): PersonalList {
  return { id: l.id, name: l.name, items: l.items.map(toItem) };
}

/** All lists, oldest first, each with its items newest first. */
export async function loadLists(): Promise<PersonalList[]> {
  return (await apiFetch<ListOut[]>("/lists")).map(toList);
}

export async function createList(name: string): Promise<PersonalList> {
  return toList(await apiFetch<ListOut>("/lists", { method: "POST", body: { name } }));
}

export async function renameList(listId: string, name: string): Promise<PersonalList> {
  return toList(await apiFetch<ListOut>(`/lists/${listId}`, { method: "PATCH", body: { name } }));
}

export async function deleteList(listId: string): Promise<void> {
  await apiFetch(`/lists/${listId}`, { method: "DELETE" });
}

export async function addListItem(listId: string, text: string): Promise<ListItem> {
  return toItem(await apiFetch<ListItemOut>(`/lists/${listId}/items`, { method: "POST", body: { text } }));
}

/** Change an item's text, its tick, or both. */
export async function updateListItem(
  listId: string,
  itemId: string,
  change: Partial<Pick<ListItem, "text" | "done">>,
): Promise<ListItem> {
  return toItem(await apiFetch<ListItemOut>(`/lists/${listId}/items/${itemId}`, { method: "PATCH", body: change }));
}

export async function deleteListItem(listId: string, itemId: string): Promise<void> {
  await apiFetch(`/lists/${listId}/items/${itemId}`, { method: "DELETE" });
}

/** Delete every ticked item in a list; returns how many were deleted. */
export async function clearTickedItems(listId: string): Promise<number> {
  return (await apiFetch<{ deleted: number }>(`/lists/${listId}/items/ticked`, { method: "DELETE" })).deleted;
}
