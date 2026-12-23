import type { JSONContent } from "@tiptap/react";

export type Workspace = "work" | "personal";

export interface User {
  name: string;
  initial: string;
}

/** 0 = nothing logged, 3 = a busy day. `null` = outside the year (padding). */
export type HeatLevel = 0 | 1 | 2 | 3 | null;

export interface YearStats {
  wins: number;
  daysLogged: number;
}

/* ---------- Personal workspace ---------- */

export interface JournalSummary {
  prompt: string;
  lastEntry: string; // e.g. "yesterday"
}

export interface Goal {
  id: string;
  title: string;
  progressLabel: string; // e.g. "21 of 24", "In progress"
  progress: number; // 0..1
}

export interface GoalsSummary {
  checkInLabel: string;
  dueLabel: string;
  goals: Goal[];
}

export interface LearningSummary {
  reading: { title: string; page: number; totalPages: number } | null;
  learning: string | null;
}

export interface IdeasSummary {
  total: number;
  newest: { id: string; text: string }[];
}

export interface PersonalHomeData {
  dateLabel: string;
  journal: JournalSummary;
  goals: GoalsSummary;
  learning: LearningSummary;
  ideas: IdeasSummary;
}

export interface ActivityEntry {
  id: string;
  date: string; // display label, e.g. "Tue, Dec 15"
  title: string;
  tags: string[];
  wins: number;
}

/* ---------- Notes ---------- */

export type NoteKind = "text" | "drawing";

interface NoteBase {
  id: string;
  workspace: Workspace;
  title: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  /** Marked as a win (star). Missing = false. */
  win?: boolean;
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
  winsOnly?: boolean;
}
