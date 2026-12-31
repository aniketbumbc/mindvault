import { JOURNAL_TAG } from "./journal";
import type { Note } from "./types";

/**
 * After a successful save, go back to Home when the note is in Work, or is a Personal
 * journal entry (the Journal card lists those). Other Personal notes stay open.
 * Uses the saved note, so moving a note or removing the "journal" tag is taken into account.
 */
export function goesHomeAfterSave(note: Note): boolean {
  if (note.workspace === "work") return true;
  return note.tags.includes(JOURNAL_TAG);
}
