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

/** The newest journal entry, written or drawn, or null if there are none yet. */
export async function latestJournalEntry(): Promise<Note | null> {
  const { notes } = await listNotesPage({ workspaces: ["personal"], tag: JOURNAL_TAG }, { limit: 1 });
  return notes[0] ?? null;
}
