/**
 * Notes persistence. The ONLY place the UI talks to for saving/loading notes.
 *
 * Today: browser localStorage (UI-only phase).
 * Later: replace the bodies below with fetch() calls to the FastAPI server,
 *   saveNote  -> POST /notes  (new)  or  PUT /notes/{id}  (update)
 *   getNote   -> GET  /notes/{id}
 *   listNotes -> GET  /notes?workspace=...
 * Function signatures are already async, so editors won't need to change.
 */
import type { Note, NoteInput, Workspace } from "./types";

const STORAGE_KEY = "mindvault.notes";

function readAll(): Note[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as Note[];
  } catch {
    return [];
  }
}

function writeAll(notes: Note[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export async function saveNote(input: NoteInput): Promise<Note> {
  const notes = readAll();
  const now = new Date().toISOString();
  const existing = input.id ? notes.find((n) => n.id === input.id) : undefined;

  const note = {
    ...input,
    id: existing?.id ?? crypto.randomUUID(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  } as Note;

  writeAll(existing ? notes.map((n) => (n.id === note.id ? note : n)) : [note, ...notes]);
  return note;
}

export async function getNote(id: string): Promise<Note | null> {
  return readAll().find((n) => n.id === id) ?? null;
}

export async function listNotes(workspace: Workspace): Promise<Note[]> {
  return readAll().filter((n) => n.workspace === workspace);
}

/**
 * Notes created on the given day (local time), newest first.
 * Later: GET /notes?workspace=...&date=YYYY-MM-DD
 */
export async function listNotesOn(workspace: Workspace, day: Date): Promise<Note[]> {
  const sameDay = (iso: string) => new Date(iso).toDateString() === day.toDateString();
  return readAll()
    .filter((n) => n.workspace === workspace && sameDay(n.createdAt))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
