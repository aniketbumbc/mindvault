"use client";

import Link from "next/link";
import { useState } from "react";
import { BookmarkIcon, FileIcon, ShapesIcon } from "@/components/icons";
import { addDays, dayKey, startOfWeek, timeLabel, weekLabel } from "@/lib/dates";
import type { NoteFilter } from "@/lib/types";
import { PeriodNav } from "./PeriodNav";
import { useNotesBetween } from "./useNotesBetween";

const SHOWN_PER_DAY = 3;

/** One row per day Mon–Sun with the day's top notes. Tap a day to open it in Day view. */
export function WeekView({
  filter,
  today,
  onPickDay,
}: {
  filter: NoteFilter;
  today: Date;
  onPickDay: (day: Date) => void;
}) {
  const currentWeek = startOfWeek(today);
  const [weekStart, setWeekStart] = useState(currentWeek);
  const byDay = useNotesBetween(filter, weekStart, addDays(weekStart, 7));
  const total = byDay ? [...byDay.values()].reduce((sum, n) => sum + n.length, 0) : null;
  const atCurrent = dayKey(weekStart) === dayKey(currentWeek);

  return (
    <div>
      <PeriodNav
        label={weekLabel(weekStart)}
        total={total}
        onPrev={() => setWeekStart(addDays(weekStart, -7))}
        onNext={() => setWeekStart(addDays(weekStart, 7))}
        atCurrent={atCurrent}
        currentLabel="This week"
        onCurrent={() => setWeekStart(currentWeek)}
      />

      <ul className="rounded-[18px] border border-surface-line bg-surface px-4 shadow-card md:px-5">
        {Array.from({ length: 7 }, (_, i) => {
          const day = addDays(weekStart, i);
          const notes = byDay?.get(dayKey(day)) ?? [];
          const future = day > today;
          const isToday = dayKey(day) === dayKey(today);

          return (
            <li
              key={i}
              className={`flex flex-col gap-2 border-b border-line py-3.5 last:border-b-0 sm:flex-row sm:gap-5 ${
                future ? "opacity-45" : ""
              }`}
            >
              <button
                type="button"
                disabled={future}
                onClick={() => onPickDay(day)}
                className="flex flex-none cursor-pointer items-baseline gap-2 text-left disabled:cursor-default sm:w-28 sm:flex-col sm:gap-0.5"
              >
                <span className={`text-sm font-semibold ${isToday ? "text-accent" : "text-ink"}`}>
                  {day.toLocaleDateString("en-GB", { weekday: "short" })}
                  {isToday && " · Today"}
                </span>
                <span className="text-xs text-ink-3">
                  {day.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
              </button>

              <div className="min-w-0 flex-1">
                {byDay === null ? (
                  <div className="shimmer h-4 w-1/2 rounded bg-line" />
                ) : notes.length === 0 ? (
                  <p className="text-sm text-ink-3">{future ? "" : "No notes"}</p>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {notes.slice(0, SHOWN_PER_DAY).map((note) => {
                      const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
                      return (
                        <li key={note.id}>
                          <Link
                            href={`/notes/${note.id}`}
                            className="flex items-center gap-2.5 rounded-lg py-0.5 hover:text-accent"
                          >
                            <Icon size={15} className="text-accent" />
                            <span className="truncate font-serif text-[15px] text-ink">{note.title}</span>
                            {note.bookmarked && (
                              <BookmarkIcon size={13} fill="currentColor" className="text-accent" aria-label="Bookmarked" />
                            )}
                            <span className="ml-auto flex-none text-xs text-ink-3">{timeLabel(note.createdAt)}</span>
                          </Link>
                        </li>
                      );
                    })}
                    {notes.length > SHOWN_PER_DAY && (
                      <li>
                        <button
                          type="button"
                          onClick={() => onPickDay(day)}
                          className="cursor-pointer text-xs font-medium text-accent hover:underline"
                        >
                          +{notes.length - SHOWN_PER_DAY} more
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
