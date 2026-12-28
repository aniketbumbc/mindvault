"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BookmarkIcon } from "@/components/icons";
import { NOTE_GRID_CLASS, NoteGridCard, NoteGridSkeleton } from "@/components/notes/NoteGridCard";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { listBookmarks, setNoteBookmark } from "@/lib/notes-store";
import type { Note } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";

const WORKSPACE_LABEL = { work: "Work", personal: "Personal" } as const;

/** Every bookmarked note in the active workspace, newest first. Unbookmarking removes it from the list. */
export function BookmarkList() {
  const { workspace } = useWorkspace();
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    listBookmarks([workspace]).then(
      (list) => {
        if (cancelled) return;
        setNotes(list);
        setError(false);
      },
      () => !cancelled && setError(true),
    );
    return () => {
      cancelled = true;
    };
  }, [workspace]);

  async function removeBookmark(note: Note) {
    const updated = await setNoteBookmark(note.id, false);
    // null = the note is gone (deleted elsewhere): drop it too.
    if (!updated || !updated.bookmarked) {
      setNotes((list) => list?.filter((n) => n.id !== note.id) ?? null);
    }
  }

  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={[WORKSPACE_LABEL[workspace], "Bookmarks"]} />
      <div className="mx-auto mt-6 max-w-[1100px] md:mt-10">
        <header className="mb-6 flex items-end justify-between gap-4 md:mb-7">
          <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink md:text-[40px]">
            Bookmarks
          </h1>
          {notes && notes.length > 0 && (
            <p className="pb-1.5 text-sm text-ink-3">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </p>
          )}
        </header>

        {error ? (
          <Message>Couldn&apos;t load your bookmarks. Check your connection and try again.</Message>
        ) : !notes ? (
          <NoteGridSkeleton />
        ) : notes.length === 0 ? (
          <Message>
            <BookmarkIcon size={22} className="mx-auto mb-2 text-ink-3" />
            No bookmarks yet. Tap the bookmark on any note to keep it here.
          </Message>
        ) : (
          <ul className={NOTE_GRID_CLASS}>
            {notes.map((note) => (
              <li key={note.id}>
                <NoteGridCard note={note} onToggleBookmark={removeBookmark} meta="date" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Message({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[24px] border border-dashed border-line-2 bg-card/60 px-5 py-8 text-center text-sm text-ink-3">
      {children}
    </div>
  );
}
