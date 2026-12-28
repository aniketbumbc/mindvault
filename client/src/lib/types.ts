import type { JSONContent } from "@tiptap/react";

export type Workspace = "work" | "personal";

export interface User {
  name: string;
  initial: string;
}

/* ---------- Personal workspace ---------- */

export interface JournalSummary {
  prompt: string;
  lastEntry: string; // e.g. "yesterday"
}

/** A measurable goal: `current` of `target` `unit` (e.g. 21 of 24 books). */
export interface Goal {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string; // "books", "km", "%", …
  dueDate?: string; // "YYYY-MM-DD"
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/** Goals card header on the Personal home. */
export interface GoalsCheckIn {
  checkInLabel: string;
  dueLabel: string;
}

export interface ListItem {
  id: string;
  text: string;
  done: boolean;
}

/** A small everyday list: to buy, to watch, places to visit… */
export interface PersonalList {
  id: string;
  name: string;
  items: ListItem[];
}

export type IdeaStatus = "new" | "exploring" | "parked";

export interface Idea {
  id: string;
  text: string;
  tags: string[];
  status: IdeaStatus;
  pinned?: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface PersonalHomeData {
  dateLabel: string;
  journal: JournalSummary;
  goals: GoalsCheckIn;
  lists: PersonalList[];
}

/* ---------- Notes ---------- */

export type NoteKind = "text" | "drawing";

interface NoteBase {
  id: string;
  workspace: Workspace;
  title: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  /** Bookmarked by the user. Missing = false. */
  bookmarked?: boolean;
}

export interface TextNote extends NoteBase {
  kind: "text";
  /** Tiptap document (formatted content): the source of truth. */
  content: JSONContent;
  /** Same text without formatting: search, previews, "Ask my notes". */
  plainText: string;
  tags: string[];
}

export interface DrawingNote extends NoteBase {
  kind: "drawing";
  /** Excalidraw scene, serialized with serializeAsJSON(). */
  scene: string;
}

export type Note = TextNote | DrawingNote;

/** What an editor sends to save. `id` present = update an existing note. */
export type NoteInput =
  | (Pick<TextNote, "kind" | "workspace" | "title" | "content" | "plainText" | "tags"> & { id?: string })
  | (Pick<DrawingNote, "kind" | "workspace" | "title" | "scene"> & { id?: string });

/* ---------- Ask (chat with your notes) ---------- */

/** "workspace" = only the active workspace, "both" = Work + Personal. */
export type AskScope = "workspace" | "both";

/** A note an answer was drawn from. */
export interface AskSource {
  noteId: string;
  title: string;
  kind: NoteKind;
  createdAt: string; // ISO
}

export type AskMessage =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; status: "thinking" }
  | { id: string; role: "assistant"; status: "done" | "error"; text: string; sources: AskSource[] };

/* ---------- Timeline ---------- */

export type TimelineView = "day" | "week" | "month";

/** Which notes a list/heatmap shows. */
export interface NoteFilter {
  workspaces: Workspace[];
  kind?: NoteKind; // undefined = all
  tag?: string;
  bookmarkedOnly?: boolean;
}
