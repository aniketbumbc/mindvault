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
import { dayKey } from "./dates";
import type { Note, NoteFilter, NoteInput, Workspace } from "./types";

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
    ...existing, // keeps fields the editor doesn't send (e.g. win)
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

/* ---------- Timeline queries ---------- */

function matches(note: Note, f: NoteFilter): boolean {
  if (!f.workspaces.includes(note.workspace)) return false;
  if (f.kind && note.kind !== f.kind) return false;
  if (f.winsOnly && !note.win) return false;
  if (f.tag && !(note.kind === "text" && note.tags.includes(f.tag))) return false;
  return true;
}

/** Matching notes, newest first. */
function query(f: NoteFilter): Note[] {
  return readAll()
    .filter((n) => matches(n, f))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * One page of notes, newest first, created before `before` (ISO, exclusive).
 * Later: GET /notes?workspace=..&kind=..&tag=..&wins=..&before=..&limit=..
 */
export async function listNotesPage(
  f: NoteFilter,
  { before, limit = 20 }: { before?: string; limit?: number } = {},
): Promise<{ notes: Note[]; nextCursor: string | null }> {
  const notes = query(f)
    .filter((n) => !before || n.createdAt < before)
    .slice(0, limit);
  return { notes, nextCursor: notes.length === limit ? notes[notes.length - 1].createdAt : null };
}

/** Notes created in [from, to), newest first. Later: GET /notes?from=..&to=.. */
export async function listNotesBetween(f: NoteFilter, from: Date, to: Date): Promise<Note[]> {
  const fromIso = from.toISOString();
  const toIso = to.toISOString();
  return query(f).filter((n) => n.createdAt >= fromIso && n.createdAt < toIso);
}

/** Note count per day ("YYYY-MM-DD") for a year. Later: GET /stats/heatmap?year=.. */
export async function getDayCounts(f: NoteFilter, year: number): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const n of query(f)) {
    const d = new Date(n.createdAt);
    if (d.getFullYear() !== year) continue;
    const key = dayKey(d);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** All tags used in these workspaces, A–Z. Later: GET /tags?workspace=.. */
export async function listTags(workspaces: Workspace[]): Promise<string[]> {
  const tags = new Set<string>();
  for (const n of readAll()) {
    if (n.kind === "text" && workspaces.includes(n.workspace)) n.tags.forEach((t) => tags.add(t));
  }
  return [...tags].sort();
}

/** Notes from the same day 1 month and 1 year ago (skips days that don't exist, e.g. 31 Feb). */
export async function notesOnThisDay(
  f: NoteFilter,
  today: Date,
): Promise<{ label: string; notes: Note[] }[]> {
  const candidates = [
    { label: "1 month ago", date: new Date(today.getFullYear(), today.getMonth() - 1, today.getDate()) },
    { label: "1 year ago", date: new Date(today.getFullYear() - 1, today.getMonth(), today.getDate()) },
  ].filter(({ date }) => date.getDate() === today.getDate());

  const all = query(f);
  return candidates
    .map(({ label, date }) => ({ label, notes: all.filter((n) => dayKey(new Date(n.createdAt)) === dayKey(date)) }))
    .filter((group) => group.notes.length > 0);
}

/** Mark or unmark a note as a win. Later: PATCH /notes/{id} { win } */
export async function setNoteWin(id: string, win: boolean): Promise<Note | null> {
  const notes = readAll();
  const note = notes.find((n) => n.id === id);
  if (!note) return null;
  const updated: Note = { ...note, win, updatedAt: new Date().toISOString() };
  writeAll(notes.map((n) => (n.id === id ? updated : n)));
  return updated;
}
