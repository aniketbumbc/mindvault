/**
 * Notes persistence. The ONLY place the UI talks to for saving/loading notes.
 * Backed by the FastAPI server (/notes). Function signatures are unchanged from
 * the localStorage version, so components didn't need to change.
 *
 * Some dashboard/timeline figures (day counts, tags, recently edited, open
 * to-dos, week summary) have no server endpoint yet: they are computed here
 * from the user's notes. Step 5 replaces them with server queries.
 */
import { ApiError, apiFetch } from "./api";
import { addDays, dayKey, startOfDay, startOfWeek } from "./dates";
import { findChecklistItems } from "./note-content";
import type { Note, NoteFilter, NoteInput, TextNote, Workspace } from "./types";

/* ---------- API shapes (snake_case, as the server sends them) ---------- */

interface NoteOutBase {
  id: string;
  workspace: Workspace;
  title: string;
  bookmarked: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}
type NoteOut =
  | (NoteOutBase & { kind: "text"; content: TextNote["content"]; plain_text: string; tags: string[] })
  | (NoteOutBase & { kind: "drawing"; scene: Record<string, unknown> });

interface NotePage {
  notes: NoteOut[];
  next_cursor: string | null;
}

/** 409 from PUT /notes/{id}: the note was saved somewhere else since it was loaded. */
export class NoteConflictError extends Error {
  readonly current: Note;

  constructor(current: Note) {
    super("This note was changed somewhere else");
    this.name = "NoteConflictError";
    this.current = current;
  }
}

/* ---------- Conversion + the updated_at each save must send ---------- */

// Last updated_at seen per note: PUT sends it, and the server refuses (409) if
// the note changed since (e.g. saved in another tab).
const lastSeen = new Map<string, string>();

function toNote(n: NoteOut): Note {
  lastSeen.set(n.id, n.updated_at);
  const base = {
    id: n.id,
    workspace: n.workspace,
    title: n.title,
    bookmarked: n.bookmarked,
    createdAt: n.created_at,
    updatedAt: n.updated_at,
  };
  return n.kind === "drawing"
    ? { ...base, kind: "drawing", scene: JSON.stringify(n.scene) } // editors use the scene as a JSON string
    : { ...base, kind: "text", content: n.content, plainText: n.plain_text, tags: n.tags };
}

/* ---------- Listing helpers ---------- */

const PAGE_SIZE = 100; // the API maximum
const MAX_PAGES = 50; // safety cap for "load all" (5,000 notes)

interface ListQuery {
  workspaces?: Workspace[];
  kind?: Note["kind"];
  tag?: string;
  bookmarked?: boolean;
  from?: Date;
  to?: Date;
}

function toQuery(q: ListQuery) {
  return {
    workspace: q.workspaces,
    kind: q.kind,
    tag: q.tag,
    bookmarked: q.bookmarked,
    from: q.from?.toISOString(),
    to: q.to?.toISOString(),
  };
}

function fromFilter(f: NoteFilter): ListQuery {
  return {
    workspaces: f.workspaces,
    kind: f.kind,
    tag: f.tag,
    bookmarked: f.bookmarkedOnly ? true : undefined,
  };
}

async function fetchPage(q: ListQuery, cursor?: string, limit = PAGE_SIZE) {
  const page = await apiFetch<NotePage>("/notes", { query: { ...toQuery(q), cursor, limit } });
  return { notes: page.notes.map(toNote), nextCursor: page.next_cursor };
}

/** Every matching note, newest first (loads page after page). */
async function fetchAll(q: ListQuery): Promise<Note[]> {
  const all: Note[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < MAX_PAGES; i++) {
    const page = await fetchPage(q, cursor);
    all.push(...page.notes);
    if (!page.nextCursor) break;
    cursor = page.nextCursor;
  }
  return all;
}

/* ---------- Single notes ---------- */

export async function saveNote(input: NoteInput): Promise<Note> {
  // The server ignores plainText (it builds plain_text from content); bookmarked has its own endpoint.
  const { id, ...body } = input;

  if (!id) {
    return toNote(await apiFetch<NoteOut>("/notes", { method: "POST", body }));
  }

  const updatedAt = lastSeen.get(id) ?? (await getNote(id))?.updatedAt;
  try {
    return toNote(
      await apiFetch<NoteOut>(`/notes/${id}`, { method: "PUT", body: { ...body, updated_at: updatedAt } }),
    );
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      // toNote() records the newer updated_at, so saving again overwrites it.
      throw new NoteConflictError(toNote((err.body as { note: NoteOut }).note));
    }
    throw err;
  }
}

export async function getNote(id: string): Promise<Note | null> {
  try {
    return toNote(await apiFetch<NoteOut>(`/notes/${id}`));
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 422)) return null;
    throw err;
  }
}

/** Bookmark or unbookmark a note (doesn't change updatedAt). */
export async function setNoteBookmark(id: string, bookmarked: boolean): Promise<Note | null> {
  try {
    return toNote(
      await apiFetch<NoteOut>(`/notes/${id}/bookmark`, { method: "PATCH", body: { bookmarked } }),
    );
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

/**
 * Tick/untick a checklist item inside a note. Doesn't change `updatedAt`, so
 * ticking to-dos from Home doesn't push the note into "Continue".
 */
export async function setTodoChecked(noteId: string, index: number, checked: boolean): Promise<void> {
  await apiFetch(`/notes/${noteId}/todos/${index}`, { method: "PATCH", body: { checked } });
}

/* ---------- Lists ---------- */

export async function listNotes(workspace: Workspace): Promise<Note[]> {
  return fetchAll({ workspaces: [workspace] });
}

/** Every bookmarked note in the given workspaces, newest first. */
export async function listBookmarks(workspaces: Workspace[]): Promise<Note[]> {
  return fetchAll({ workspaces, bookmarked: true });
}

/** Notes created on the given day (local time), newest first. */
export async function listNotesOn(workspace: Workspace, day: Date): Promise<Note[]> {
  const from = startOfDay(day);
  return fetchAll({ workspaces: [workspace], from, to: addDays(from, 1) });
}

/**
 * One page of notes, newest first.
 * `cursor`: the `nextCursor` of the previous page. `before`: start at notes
 * created before this time (ISO), e.g. when jumping to a date.
 */
export async function listNotesPage(
  f: NoteFilter,
  { cursor, before, limit = 20 }: { cursor?: string; before?: string; limit?: number } = {},
): Promise<{ notes: Note[]; nextCursor: string | null }> {
  const q = { ...fromFilter(f), to: before && !cursor ? new Date(before) : undefined };
  return fetchPage(q, cursor, limit);
}

/** Notes created in [from, to), newest first. */
export async function listNotesBetween(f: NoteFilter, from: Date, to: Date): Promise<Note[]> {
  return fetchAll({ ...fromFilter(f), from, to });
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

  const groups = await Promise.all(
    candidates.map(async ({ label, date }) => ({
      label,
      notes: await listNotesBetween(f, startOfDay(date), addDays(startOfDay(date), 1)),
    })),
  );
  return groups.filter((group) => group.notes.length > 0);
}

/* ---------- Timeline figures (computed here until Step 5) ---------- */

/** Note count per day ("YYYY-MM-DD") for a year. Later: GET /stats/heatmap?year=.. */
export async function getDayCounts(f: NoteFilter, year: number): Promise<Record<string, number>> {
  const notes = await fetchAll({ ...fromFilter(f), from: new Date(year, 0, 1), to: new Date(year + 1, 0, 1) });
  const counts: Record<string, number> = {};
  for (const n of notes) {
    const key = dayKey(new Date(n.createdAt));
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** All tags used in these workspaces, A–Z. Later: GET /tags?workspace=.. */
export async function listTags(workspaces: Workspace[]): Promise<string[]> {
  const tags = new Set<string>();
  for (const n of await fetchAll({ workspaces, kind: "text" })) {
    if (n.kind === "text") n.tags.forEach((t) => tags.add(t));
  }
  return [...tags].sort();
}

/* ---------- Work home dashboard (computed here until Step 5) ---------- */

/** Most recently edited notes. Later: GET /notes/recent */
export async function listRecentlyEdited(workspaces: Workspace[], limit = 3): Promise<Note[]> {
  return (await fetchAll({ workspaces }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit);
}

export interface OpenTodo {
  noteId: string;
  noteTitle: string;
  /** Position of the item in its note (see note-content.ts). */
  index: number;
  text: string;
}

/** Unticked checklist items across notes, most recently edited notes first. Later: GET /todos/open */
export async function listOpenTodos(
  workspaces: Workspace[],
  limit = 6,
): Promise<{ todos: OpenTodo[]; total: number }> {
  const todos = (await fetchAll({ workspaces, kind: "text" }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .flatMap((n) =>
      n.kind === "text" && n.content
        ? findChecklistItems(n.content)
            .filter((item) => !item.checked && item.text)
            .map((item) => ({ noteId: n.id, noteTitle: n.title, index: item.index, text: item.text }))
        : [],
    );
  return { todos: todos.slice(0, limit), total: todos.length };
}

export interface WeekSummary {
  /** Mon–Sun of the current week with note counts. */
  days: { date: Date; count: number }[];
  notes: number;
  /** Notes created this week that are bookmarked. */
  bookmarks: number;
  /** Days in a row with at least one note, up to today (or yesterday if nothing yet today). */
  streak: number;
}

/** Later: GET /stats/week */
export async function getWeekSummary(workspaces: Workspace[], today: Date): Promise<WeekSummary> {
  const notes = await fetchAll({ workspaces });
  const perDay = new Map<string, number>();
  for (const n of notes) {
    const key = dayKey(new Date(n.createdAt));
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }

  const weekStart = startOfWeek(today);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, count: perDay.get(dayKey(date)) ?? 0 };
  });
  const weekKeys = new Set(days.map((d) => dayKey(d.date)));
  const thisWeek = notes.filter((n) => weekKeys.has(dayKey(new Date(n.createdAt))));

  let cursor = perDay.has(dayKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (perDay.has(dayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  return {
    days,
    notes: thisWeek.length,
    bookmarks: thisWeek.filter((n) => n.bookmarked).length,
    streak,
  };
}
