"use client";

import Link from "next/link";
import { SunIcon } from "@/components/icons";
import { NoteListItem } from "@/components/notes/NoteListItem";
import { setNoteWin } from "@/lib/notes-store";
import type { Note } from "@/lib/types";

/** Notes created today, newest first, with the win star. */
export function TodayFeed({ notes, onChanged }: { notes: Note[]; onChanged: () => void }) {
  async function toggleWin(note: Note) {
    await setNoteWin(note.id, !note.win);
    onChanged();
  }

  return (
    <section className="rounded-[18px] border border-line bg-card px-4 pt-4 shadow-card md:px-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.01em] text-ink">
          <SunIcon size={18} className="text-accent" />
          Today
          {notes.length > 0 && <span className="text-sm font-normal text-ink-3">· {notes.length}</span>}
        </h2>
        <Link href="/timeline" className="text-sm font-medium text-accent hover:underline">
          Timeline
        </Link>
      </div>

      {notes.length === 0 ? (
        <p className="py-6 text-sm text-ink-3">Nothing yet today. Start typing above.</p>
      ) : (
        <div className="mt-1">
          {notes.map((note) => (
            <NoteListItem key={note.id} note={note} onToggleWin={toggleWin} />
          ))}
        </div>
      )}
    </section>
  );
}
