"use client";

import type { ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { ScrollToEnd } from "@/components/ui/ScrollToEnd";
import { addDays, dayKey, startOfWeek } from "@/lib/dates";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Workspace accent at increasing strength; 0 = no notes.
const LEVEL_CLASS = ["bg-heat-0", "bg-accent/30", "bg-accent/60", "bg-accent"] as const;

function level(count: number): 0 | 1 | 2 | 3 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  return 3;
}

const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86_400_000);

interface CalendarHeatmapProps {
  year: number;
  counts: Record<string, number>;
  today: Date;
  onSelect: (day: Date) => void;
  onYearChange: (year: number) => void;
}

/** A year of notes: one square per day (rows Mon–Sun), tap a day to jump to it. */
export function CalendarHeatmap({ year, counts, today, onSelect, onYearChange }: CalendarHeatmapProps) {
  const gridStart = startOfWeek(new Date(year, 0, 1));
  const weeks = Math.ceil((daysBetween(gridStart, new Date(year, 11, 31)) + 1) / 7);
  const cols = { gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` };
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return (
    <section className="rounded-[18px] border border-line bg-card px-4 py-4 shadow-card md:px-6 md:py-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm text-ink-2">
          <span className="font-semibold text-ink">{total}</span> {total === 1 ? "note" : "notes"} in {year}
        </p>
        <div className="flex items-center gap-1">
          <YearButton label="Previous year" onClick={() => onYearChange(year - 1)}>
            <ChevronLeftIcon size={16} />
          </YearButton>
          <span className="w-12 text-center text-sm font-medium text-ink">{year}</span>
          <YearButton label="Next year" disabled={year >= today.getFullYear()} onClick={() => onYearChange(year + 1)}>
            <ChevronRightIcon size={16} />
          </YearButton>
        </div>
      </div>

      {/* Remount per year so the scroll position resets to the latest weeks. */}
      <ScrollToEnd key={year}>
        <div className="flex min-w-[720px] flex-col gap-2 pb-1">
          <div className="grid gap-[3px] text-xs text-ink-3" style={cols}>
            {MONTHS.map((name, m) => (
              <span
                key={name}
                className="whitespace-nowrap"
                style={{ gridColumn: `${Math.floor(daysBetween(gridStart, new Date(year, m, 1)) / 7) + 1} / span 3` }}
              >
                {name}
              </span>
            ))}
          </div>
          <div className="grid grid-flow-col grid-rows-[repeat(7,11px)] gap-[3px]" style={cols}>
            {Array.from({ length: weeks * 7 }, (_, i) => {
              const day = addDays(gridStart, i);
              if (day.getFullYear() !== year) return <span key={i} />;
              const key = dayKey(day);
              const count = counts[key] ?? 0;
              const isToday = key === dayKey(today);
              const isFuture = day > today;
              const label = `${count} ${count === 1 ? "note" : "notes"} on ${day.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })}`;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={isFuture}
                  onClick={() => onSelect(day)}
                  title={label}
                  aria-label={label}
                  className={`cursor-pointer rounded-[2px] hover:ring-1 hover:ring-ink-3 disabled:cursor-default disabled:opacity-40 disabled:hover:ring-0 ${
                    LEVEL_CLASS[level(count)]
                  } ${isToday ? "outline-2 outline-offset-1 outline-ink" : ""}`}
                />
              );
            })}
          </div>
        </div>
      </ScrollToEnd>

      <div className="mt-2 hidden items-center justify-end gap-1.5 text-xs text-ink-3 md:flex">
        Less
        {LEVEL_CLASS.map((c) => (
          <span key={c} className={`h-2.5 w-2.5 rounded-[2px] ${c}`} />
        ))}
        More
      </div>
    </section>
  );
}

function YearButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-2 hover:bg-ink/5 disabled:cursor-default disabled:opacity-35"
    >
      {children}
    </button>
  );
}
