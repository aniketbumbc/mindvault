import type { JSONContent } from "@tiptap/react";

export type Workspace = "work" | "personal";

export interface User {
  name: string;
  initial: string;
}

/* ---------- Personal workspace ---------- */

/** A Personal goal: a name, ticked off when done. */
export interface Goal {
  id: string;
  title: string;
  done: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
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
  /** When it was moved to the bin (ISO); set only for notes in the bin. */
  deletedAt?: string;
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
  tags: string[]; // e.g. "journal" for a drawn journal entry
}

export type Note = TextNote | DrawingNote;

/** What an editor sends to save. `id` present = update an existing note. */
export type NoteInput =
  | (Pick<TextNote, "kind" | "workspace" | "title" | "content" | "plainText" | "tags"> & { id?: string })
  | (Pick<DrawingNote, "kind" | "workspace" | "title" | "scene" | "tags"> & { id?: string });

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
