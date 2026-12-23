/**
 * Personal lists persistence (To buy, To watch, …).
 * Today: browser localStorage. Later: GET /lists and PUT /lists on FastAPI.
 */
import type { PersonalList } from "./types";

const STORAGE_KEY = "mindvault.lists";

/** Saved lists, or null if nothing has been saved yet (use the starter lists). */
export async function loadLists(): Promise<PersonalList[] | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersonalList[]) : null;
  } catch {
    return null;
  }
}

export async function saveLists(lists: PersonalList[]): Promise<void> {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
}
