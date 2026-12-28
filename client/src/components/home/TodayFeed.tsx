"use client";

import Link from "next/link";
import { SunIcon } from "@/components/icons";
import { NoteListItem } from "@/components/notes/NoteListItem";
import { setNoteBookmark } from "@/lib/notes-store";
import type { Note } from "@/lib/types";

/** Notes created today, newest first, with the bookmark button. */
export function TodayFeed({ notes, onChanged }: { notes: Note[]; onChanged: () => void }) {
  async function toggleBookmark(note: Note) {
    await setNoteBookmark(note.id, !note.bookmarked);
    onChanged();
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 className="flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.02em] text-ink">
          <SunIcon size={20} className="text-accent" />
          <span className="brand-title">Today</span>
          {notes.length > 0 && (
            <span className="rounded-full bg-accent/12 px-2.5 py-0.5 text-[12px] font-semibold text-accent">
              {notes.length}
            </span>
          )}
        </h2>
        <Link
          href="/timeline"
          className="rounded-full border border-line bg-card px-4 py-1.5 text-sm font-semibold text-accent shadow-card hover:bg-panel"
        >
          Timeline
        </Link>
      </div>

      {notes.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-line-2 bg-card/60 px-5 py-6 text-sm text-ink-3">
          Nothing yet today. Start typing above.
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {notes.map((note) => (
            <NoteListItem key={note.id} note={note} onToggleBookmark={toggleBookmark} variant="card" />
          ))}
        </div>
      )}
    </section>
  );
}
