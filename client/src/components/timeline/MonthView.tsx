"use client";

import { useState } from "react";
import { addMonths, dayKey, monthLabel, startOfMonth } from "@/lib/dates";
import type { NoteFilter } from "@/lib/types";
import { PeriodNav } from "./PeriodNav";
import { useNotesBetween } from "./useNotesBetween";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_DOTS = 3;
const MAX_TITLES = 2;

/**
 * Calendar grid for a month. Phones: dots per note. Wide screens: note titles.
 * Tap a day to open it in Day view.
 */
export function MonthView({
  filter,
  today,
  onPickDay,
}: {
  filter: NoteFilter;
  today: Date;
  onPickDay: (day: Date) => void;
}) {
  const currentMonth = startOfMonth(today);
  const [month, setMonth] = useState(currentMonth);
  const byDay = useNotesBetween(filter, month, addMonths(month, 1));
  const total = byDay ? [...byDay.values()].reduce((sum, n) => sum + n.length, 0) : null;

  const leadingBlanks = (month.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  return (
    <div>
      <PeriodNav
        label={monthLabel(month)}
        total={total}
        onPrev={() => setMonth(addMonths(month, -1))}
        onNext={() => setMonth(addMonths(month, 1))}
        atCurrent={dayKey(month) === dayKey(currentMonth)}
        currentLabel="This month"
        onCurrent={() => setMonth(currentMonth)}
      />

      <div className="overflow-hidden rounded-[18px] border border-surface-line bg-surface shadow-card">
        <div className="grid grid-cols-7 border-b border-line bg-panel text-center text-xs font-medium text-ink-3">
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-2">
              <span className="md:hidden">{d[0]}</span>
              <span className="hidden md:inline">{d}</span>
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {Array.from({ length: leadingBlanks }, (_, i) => (
            <span key={`blank-${i}`} className="border-r border-b border-line bg-panel/40" />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = new Date(month.getFullYear(), month.getMonth(), i + 1);
            const notes = byDay?.get(dayKey(day)) ?? [];
            const isToday = dayKey(day) === dayKey(today);
            const future = day > today;
            const label = `${day.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}: ${notes.length} ${
              notes.length === 1 ? "note" : "notes"
            }`;

            return (
              <button
                key={i}
                type="button"
                disabled={future}
                onClick={() => onPickDay(day)}
                aria-label={label}
                title={label}
                className="flex min-h-16 cursor-pointer flex-col items-start gap-1 border-r border-b border-line p-1.5 text-left hover:bg-panel/60 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent md:min-h-24 md:p-2 [&:nth-child(7n)]:border-r-0"
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    isToday ? "bg-accent font-semibold text-white" : "text-ink-2"
                  }`}
                >
                  {i + 1}
                </span>

                {notes.length > 0 && (
                  <>
                    {/* Phones: dots */}
                    <span className="flex flex-wrap gap-1 pl-1 lg:hidden">
                      {notes.slice(0, MAX_DOTS).map((n) => (
                        <span
                          key={n.id}
                          title={n.bookmarked ? "Bookmarked" : undefined}
                          className={`h-1.5 w-1.5 rounded-full ${n.bookmarked ? "bg-accent-strong" : "bg-accent/45"}`}
                        />
                      ))}
                      {notes.length > MAX_DOTS && (
                        <span className="text-[10px] leading-none text-ink-3">+{notes.length - MAX_DOTS}</span>
                      )}
                    </span>
                    {/* Wide screens: titles */}
                    <span className="hidden w-full flex-col gap-0.5 lg:flex">
                      {notes.slice(0, MAX_TITLES).map((n) => (
                        <span
                          key={n.id}
                          className="truncate rounded bg-accent/10 px-1.5 py-0.5 text-[10px] text-accent"
                        >
                          {n.title}
                        </span>
                      ))}
                      {notes.length > MAX_TITLES && (
                        <span className="px-1.5 text-[10px] text-ink-3">+{notes.length - MAX_TITLES} more</span>
                      )}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
