import type { NoteKind } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Name for a note saved without one, the same in Work and Personal:
 * "Note · 31.12.26, 14.10" or "Draw · 31.12.26, 14.10" (day.month.year, 24-hour time).
 */
export function autoNoteTitle(kind: NoteKind, now: Date = new Date()): string {
  const date = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${pad(now.getFullYear() % 100)}`;
  const time = `${pad(now.getHours())}.${pad(now.getMinutes())}`;
  return `${kind === "drawing" ? "Draw" : "Note"} · ${date}, ${time}`;
}
