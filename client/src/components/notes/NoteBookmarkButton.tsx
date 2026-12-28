"use client";

import { useState } from "react";
import { BookmarkIcon } from "@/components/icons";
import { setNoteBookmark } from "@/lib/notes-store";

/**
 * Bookmark toggle in the note editor header. Saves straight away (separate from Save,
 * and doesn't change updatedAt, so it never causes a save conflict).
 * A new note has no id yet: the button is disabled until its first save.
 */
export function NoteBookmarkButton({ noteId, initial = false }: { noteId?: string; initial?: boolean }) {
  const [bookmarked, setBookmarked] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!noteId) return;
    const next = !bookmarked;
    setBookmarked(next); // show it straight away; undo if the server says no
    setBusy(true);
    try {
      const saved = await setNoteBookmark(noteId, next);
      if (saved) setBookmarked(Boolean(saved.bookmarked));
      else setBookmarked(!next);
    } catch {
      setBookmarked(!next);
    } finally {
      setBusy(false);
    }
  }

  const label = !noteId ? "Save the note to bookmark it" : bookmarked ? "Remove bookmark" : "Bookmark";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!noteId || busy}
      aria-pressed={bookmarked}
      aria-label={label}
      title={label}
      className={`flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-[10px] hover:bg-ink/5 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent ${
        bookmarked ? "text-accent" : "text-ink-3"
      }`}
    >
      <BookmarkIcon size={20} fill={bookmarked ? "currentColor" : "none"} />
    </button>
  );
}
