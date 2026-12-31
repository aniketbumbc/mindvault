/**
 * Journal entries are ordinary Personal notes (written or drawn) with the "journal" tag,
 * so they also show in Today, Timeline and search.
 */
import { listNotesPage } from "./notes-store";
import type { Note } from "./types";

export const JOURNAL_TAG = "journal";

export const JOURNAL_PROMPT = "What gave you energy today, and what drained it?";

/** "Journal · 31 Dec 2026" */
export function journalTitle(date: Date): string {
  return `Journal · ${date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}

/** The newest journal entries, written or drawn, newest first. */
export async function listJournalEntries(limit = 5): Promise<Note[]> {
  const { notes } = await listNotesPage({ workspaces: ["personal"], tag: JOURNAL_TAG }, { limit });
  return notes;
}
