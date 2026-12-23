"use client";

import { useEffect, useState } from "react";
import { CalendarIcon } from "@/components/icons";
import { NoteListItem } from "@/components/notes/NoteListItem";
import { notesOnThisDay } from "@/lib/notes-store";
import type { Note, NoteFilter } from "@/lib/types";

/** Notes from the same day 1 month / 1 year ago. Renders nothing when there are none. */
export function OnThisDay({ filter, today }: { filter: NoteFilter; today: Date }) {
  const [groups, setGroups] = useState<{ label: string; notes: Note[] }[]>([]);

  useEffect(() => {
    let cancelled = false;
    notesOnThisDay(filter, today).then((g) => {
      if (!cancelled) setGroups(g);
    });
    return () => {
      cancelled = true;
    };
  }, [filter, today]);

  if (groups.length === 0) return null;

  return (
    <section className="mb-8 rounded-[18px] border border-accent/25 bg-accent/5 px-4 pt-4 pb-1 md:px-5">
      <h2 className="flex items-center gap-2.5 text-sm font-semibold text-ink">
        <CalendarIcon size={16} className="text-accent" />
        On this day
      </h2>
      {groups.map((g) => (
        <div key={g.label} className="mt-3">
          <p className="text-xs font-medium tracking-[0.06em] text-ink-3 uppercase">{g.label}</p>
          {g.notes.map((note) => (
            <NoteListItem key={note.id} note={note} />
          ))}
        </div>
      ))}
    </section>
  );
}
