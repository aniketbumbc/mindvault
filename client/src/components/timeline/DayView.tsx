"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpIcon } from "@/components/icons";
import { NoteListItem } from "@/components/notes/NoteListItem";
import { addDays, dayHeading, dayKey } from "@/lib/dates";
import { listNotesPage, setNoteBookmark } from "@/lib/notes-store";
import type { Note, NoteFilter } from "@/lib/types";
import { OnThisDay } from "./OnThisDay";

interface DayViewProps {
  filter: NoteFilter;
  today: Date;
  /** Show notes from this day and earlier; null = from the latest. */
  jumpDate: Date | null;
  onBackToLatest: () => void;
  /** Called after a note changes (e.g. bookmark toggled) so counts can refresh. */
  onNotesChanged: () => void;
}

/**
 * Notes grouped by day, newest first, loading older pages as you scroll.
 * Remount (via `key`) when filter or jump date change to start over.
 */
export function DayView({ filter, today, jumpDate, onBackToLatest, onNotesChanged }: DayViewProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  // undefined = nothing loaded yet, null = no more pages
  const [cursor, setCursor] = useState<string | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || cursor === null) return;
    loadingRef.current = true;
    setLoading(true);
    // First page: start at the jump date (if any). Later pages: continue from the cursor.
    const page = await listNotesPage(
      filter,
      cursor ? { cursor } : { before: jumpDate ? addDays(jumpDate, 1).toISOString() : undefined },
    );
    setNotes((n) => [...n, ...page.notes]);
    setCursor(page.nextCursor);
    loadingRef.current = false;
    setLoading(false);
  }, [cursor, filter, jumpDate]);

  // Load the next page whenever the bottom of the list comes into view.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || cursor === null) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMore();
    }, { rootMargin: "400px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, cursor]);

  const groups = useMemo(() => {
    const byDay = new Map<string, { date: Date; notes: Note[] }>();
    for (const note of notes) {
      const date = new Date(note.createdAt);
      const key = dayKey(date);
      if (!byDay.has(key)) byDay.set(key, { date, notes: [] });
      byDay.get(key)!.notes.push(note);
    }
    return [...byDay.entries()].map(([key, g]) => ({ key, ...g }));
  }, [notes]);

  async function toggleBookmark(note: Note) {
    const updated = await setNoteBookmark(note.id, !note.bookmarked);
    if (!updated) return;
    setNotes((ns) =>
      filter.bookmarkedOnly && !updated.bookmarked
        ? ns.filter((n) => n.id !== updated.id) // no longer matches "Bookmarked only"
        : ns.map((n) => (n.id === updated.id ? updated : n)),
    );
    onNotesChanged();
  }

  const finished = cursor === null;
  const filtered = Boolean(filter.kind || filter.tag || filter.bookmarkedOnly);

  return (
    <div>
      {jumpDate ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-panel px-4 py-3 text-sm text-ink-2">
          <span>
            Showing notes from{" "}
            <strong className="font-semibold text-ink">{dayHeading(jumpDate, today)}</strong> and earlier
          </span>
          <button
            type="button"
            onClick={onBackToLatest}
            className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-accent hover:underline"
          >
            <ArrowUpIcon size={14} />
            Back to latest
          </button>
        </div>
      ) : (
        <OnThisDay filter={filter} today={today} />
      )}

      {groups.map((group) => (
        <section key={group.key} className="relative pb-6 pl-7">
          {/* Timeline rail, with a dot on each day heading */}
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-[7px] w-0.5 bg-timeline" />
          <h2 className="sticky top-14 z-[5] -ml-7 flex items-center gap-3 bg-bg/95 py-2.5 pl-0.5 backdrop-blur lg:top-0">
            <span className="h-3 w-3 flex-none rounded-full bg-accent ring-4 ring-bg" />
            <span className="font-serif text-lg text-ink">{dayHeading(group.date, today)}</span>
            <span className="text-xs text-ink-3">
              {group.notes.length} {group.notes.length === 1 ? "note" : "notes"}
            </span>
          </h2>
          <div className="mt-1 rounded-[18px] border border-surface-line bg-surface px-4 shadow-card md:px-3">
            {group.notes.map((note) => (
              <NoteListItem key={note.id} note={note} onToggleBookmark={toggleBookmark} />
            ))}
          </div>
        </section>
      ))}

      {finished && notes.length === 0 && (
        <div className="rounded-[18px] border border-line bg-card px-6 py-12 text-center">
          <p className="font-serif text-xl text-ink">
            {jumpDate ? "No notes on or before this day." : filtered ? "No notes match these filters." : "No notes yet."}
          </p>
          {!jumpDate && !filtered && (
            <p className="mt-2 text-sm text-ink-3">
              <Link href="/notes/new" className="text-accent hover:underline">
                Write a note
              </Link>{" "}
              or{" "}
              <Link href="/notes/new/drawing" className="text-accent hover:underline">
                start a drawing
              </Link>{" "}
              and it will show up here.
            </p>
          )}
        </div>
      )}

      <div ref={sentinelRef} className="h-px" />
      {loading && <p className="py-4 text-center text-sm text-ink-3">Loading…</p>}
      {finished && notes.length > 0 && (
        <p className="py-4 text-center text-xs text-ink-3">That&apos;s the beginning of your timeline.</p>
      )}
    </div>
  );
}
