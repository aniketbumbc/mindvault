/**
 * Notes persistence. The ONLY place the UI talks to for saving/loading notes.
 * Backed by the FastAPI server (/notes). Function signatures are unchanged from
 * the localStorage version, so components didn't need to change.
 *
 * Timeline and dashboard figures come from /stats, /tags and /todos (Step 5).
 * Only "recently edited" is still worked out here from the user's notes.
 */
import { ApiError, apiFetch } from "./api";
import { addDays, browserTimeZone, dayKey, parseDayKey, startOfDay } from "./dates";
import type { Note, NoteFilter, NoteInput, NoteKind, TextNote, Workspace } from "./types";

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
  | (NoteOutBase & { kind: "drawing"; scene: Record<string, unknown>; tags: string[] });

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
    ...(n.deleted_at && { deletedAt: n.deleted_at }),
  };
  return n.kind === "drawing"
    ? { ...base, kind: "drawing", scene: JSON.stringify(n.scene), tags: n.tags } // editors use the scene as a JSON string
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

/* ---------- Bin (soft delete; the server deletes for good after 30 days) ---------- */

/** Days a note stays in the bin before the server deletes it for good (TRASH_RETENTION_DAYS). */
export const BIN_RETENTION_DAYS = 30;

/** Move a note to the bin. It can be restored for BIN_RETENTION_DAYS. */
export async function deleteNote(id: string): Promise<void> {
  await apiFetch(`/notes/${id}`, { method: "DELETE" });
}

/** Notes in the bin, most recently deleted first (up to 100). */
/* ---------- Search ---------- */

/** A matching note, without its content (open /notes/{id} for that). */
export interface SearchHit {
  id: string;
  kind: NoteKind;
  workspace: Workspace;
  title: string;
  tags: string[];
  bookmarked: boolean;
  createdAt: string;
  updatedAt: string;
  /** Piece of the note's text with matches wrapped in ⟪ ⟫ (use snippetParts). Empty when only the title or tags matched. */
  snippet?: string;
}

interface SearchHitOut {
  id: string;
  kind: NoteKind;
  workspace: Workspace;
  title: string;
  tags: string[];
  bookmarked: boolean;
  created_at: string;
  updated_at: string;
  snippet: string | null;
}

// Must match HIGHLIGHT_START / HIGHLIGHT_END in server/app/services/search.py.
const HIGHLIGHT_START = "⟪";
const HIGHLIGHT_END = "⟫";

/**
 * Notes whose title, tags or text match `q`, best first. Notes in the bin are skipped.
 * Leave `workspace` out to search both spaces. Pass `signal` to cancel an older search.
 */
export async function searchNotes(
  q: string,
  { workspace, limit, signal }: { workspace?: Workspace; limit?: number; signal?: AbortSignal } = {},
): Promise<SearchHit[]> {
  const query = q.trim();
  if (!query) return [];
  const data = await apiFetch<{ results: SearchHitOut[] }>("/search", {
    query: { q: query.slice(0, 200), workspace, limit },
    signal,
  });
  return data.results.map((r) => ({
    id: r.id,
    kind: r.kind,
    workspace: r.workspace,
    title: r.title,
    tags: r.tags,
    bookmarked: r.bookmarked,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    ...(r.snippet && { snippet: r.snippet }),
  }));
}

/** "buy ⟪milk⟫ today" → [{ text: "buy " }, { text: "milk", match: true }, { text: " today" }]. Render as text, not HTML. */
export function snippetParts(snippet: string): { text: string; match?: true }[] {
  const parts: { text: string; match?: true }[] = [];
  for (const [i, piece] of snippet.split(HIGHLIGHT_START).entries()) {
    if (i === 0) {
      if (piece) parts.push({ text: piece });
      continue;
    }
    const end = piece.indexOf(HIGHLIGHT_END);
    if (end === -1) {
      parts.push({ text: piece });
      continue;
    }
    if (end > 0) parts.push({ text: piece.slice(0, end), match: true });
    const rest = piece.slice(end + HIGHLIGHT_END.length);
    if (rest) parts.push({ text: rest });
  }
  return parts;
}

export async function listBin(): Promise<Note[]> {
  return (await apiFetch<NoteOut[]>("/notes/trash")).map(toNote);
}

/** Take a note out of the bin; it goes back to its place in the timeline. */
export async function restoreNote(id: string): Promise<Note> {
  return toNote(await apiFetch<NoteOut>(`/notes/${id}/restore`, { method: "POST" }));
}

/** Delete one note in the bin for good. */
export async function deleteNoteForever(id: string): Promise<void> {
  await apiFetch(`/notes/${id}/forever`, { method: "DELETE" });
}

/** Delete every note in the bin for good. Returns how many. */
export async function emptyBin(): Promise<number> {
  return (await apiFetch<{ deleted: number }>("/notes/trash", { method: "DELETE" })).deleted;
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

/* ---------- Timeline and dashboard figures (server: /stats, /tags, /todos) ---------- */
/* The stats endpoints work in local days: each call sends the browser's timezone. */

/** Note count per local day ("YYYY-MM-DD") for a year, with the Timeline filters. */
export async function getDayCounts(f: NoteFilter, year: number): Promise<Record<string, number>> {
  const res = await apiFetch<{ year: number; counts: Record<string, number> }>("/stats/heatmap", {
    query: { ...toQuery(fromFilter(f)), year, tz: browserTimeZone() },
  });
  return res.counts;
}

/** All tags used in these workspaces, A–Z. */
export async function listTags(workspaces: Workspace[]): Promise<string[]> {
  const res = await apiFetch<{ tags: string[] }>("/tags", { query: { workspace: workspaces } });
  return res.tags;
}

/* ---------- Work home dashboard ---------- */

/**
 * Most recently edited notes. Still computed here: there is no /notes/recent
 * (skipped in Step 5), and the list endpoint sorts by creation date.
 */
export async function listRecentlyEdited(workspaces: Workspace[], limit = 3): Promise<Note[]> {
  return (await fetchAll({ workspaces }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit);
}

export interface OpenTodo {
  noteId: string;
  noteTitle: string;
  /** Position of the item in its note (for PATCH /notes/{id}/todos/{index}). */
  index: number;
  text: string;
}

interface OpenTodosOut {
  todos: { note_id: string; note_title: string; index: number; text: string }[];
  total: number;
}

/** Every unticked checklist item across notes, most recently edited notes first. */
export async function listOpenTodos(workspaces: Workspace[]): Promise<{ todos: OpenTodo[]; total: number }> {
  const res = await apiFetch<OpenTodosOut>("/todos/open", { query: { workspace: workspaces } });
  return {
    todos: res.todos.map((t) => ({ noteId: t.note_id, noteTitle: t.note_title, index: t.index, text: t.text })),
    total: res.total,
  };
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

interface WeekOut {
  days: { date: string; count: number }[];
  notes: number;
  bookmarks: number;
  streak: number;
}

/** This week (Mon–Sun around `today`, local days): per-day counts, notes, bookmarks, streak. */
export async function getWeekSummary(workspaces: Workspace[], today: Date): Promise<WeekSummary> {
  const res = await apiFetch<WeekOut>("/stats/week", {
    query: { workspace: workspaces, date: dayKey(today), tz: browserTimeZone() },
  });
  return {
    days: res.days.map((d) => ({ date: parseDayKey(d.date), count: d.count })),
    notes: res.notes,
    bookmarks: res.bookmarks,
    streak: res.streak,
  };
}
