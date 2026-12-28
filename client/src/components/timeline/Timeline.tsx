"use client";

import { useSearchParams } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { browser } from "react-dom";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { dayKey, parseDayKey } from "@/lib/dates";
import { getDayCounts, listTags } from "@/lib/notes-store";
import type { NoteFilter, TimelineView } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { CalendarHeatmap } from "./CalendarHeatmap";
import { DayView } from "./DayView";
import { MonthView } from "./MonthView";
import { DEFAULT_FILTERS, TimelineFilters, type TimelineFilterState } from "./TimelineFilters";
import { WeekView } from "./WeekView";

const WORKSPACE_LABEL = { work: "Work", personal: "Personal" } as const;

const VIEWS: TimelineView[] = ["day", "week", "month"];

/**
 * Starting state from the address, so other pages can link in:
 * /timeline?view=week · ?date=2026-12-21 · ?bookmarks=1 · ?tag=pricing-v2
 */
function readParams(params: URLSearchParams) {
  const view = params.get("view");
  const date = params.get("date");
  return {
    view: VIEWS.includes(view as TimelineView) ? (view as TimelineView) : "day",
    jumpDate: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? parseDayKey(date) : null,
    filters: { ...DEFAULT_FILTERS, bookmarkedOnly: params.get("bookmarks") === "1", tag: params.get("tag") ?? "" },
  };
}

/** Your whole history of notes: year heatmap, filters, and Day / Week / Month views. */
export function Timeline() {
  // Browser-only: "today" must be the user's local date, and notes live in localStorage.
  use(browser("The timeline depends on the local date and notes saved in this browser."));

  const { workspace } = useWorkspace();
  const [today] = useState(() => new Date());
  const searchParams = useSearchParams();
  const [initial] = useState(() => readParams(new URLSearchParams(searchParams.toString())));
  const [view, setView] = useState<TimelineView>(initial.view);
  const [filters, setFilters] = useState<TimelineFilterState>(initial.filters);
  const [jumpDate, setJumpDate] = useState<Date | null>(initial.jumpDate);
  const [year, setYear] = useState(today.getFullYear());
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [tags, setTags] = useState<string[]>([]);
  const [changes, setChanges] = useState(0); // bump to refresh counts after edits
  const contentRef = useRef<HTMLDivElement>(null);

  const noteFilter = useMemo<NoteFilter>(
    () => ({
      workspaces: filters.scope === "both" ? ["work", "personal"] : [workspace],
      kind: filters.kind === "all" ? undefined : filters.kind,
      tag: filters.tag || undefined,
      bookmarkedOnly: filters.bookmarkedOnly || undefined,
    }),
    [filters, workspace],
  );

  useEffect(() => {
    let cancelled = false;
    getDayCounts(noteFilter, year).then((c) => !cancelled && setCounts(c));
    return () => {
      cancelled = true;
    };
  }, [noteFilter, year, changes]);

  useEffect(() => {
    let cancelled = false;
    listTags(noteFilter.workspaces).then((t) => !cancelled && setTags(t));
    return () => {
      cancelled = true;
    };
  }, [noteFilter.workspaces]);

  /** Heatmap / calendar / date picker: open that day in Day view. */
  function pickDay(day: Date) {
    setJumpDate(day);
    setView("day");
    contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={[WORKSPACE_LABEL[workspace], "Timeline"]} />
      <div className="mx-auto mt-6 max-w-[860px] md:mt-10">
        <header className="mb-6 md:mb-7">
          <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink md:text-[40px]">
            Timeline
          </h1>
          <p className="mt-2 text-sm text-ink-3">Everything you&apos;ve captured, day by day.</p>
        </header>

        <CalendarHeatmap year={year} counts={counts} today={today} onSelect={pickDay} onYearChange={setYear} />

        <div className="mt-6">
          <TimelineFilters
            view={view}
            onViewChange={setView}
            filters={filters}
            onFiltersChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
            tags={tags}
            maxDate={dayKey(today)}
            onJump={pickDay}
          />
        </div>

        <div ref={contentRef} className="mt-6 scroll-mt-20 lg:scroll-mt-4">
          {view === "day" && (
            <DayView
              // Start over when filters or the jump date change.
              key={`${JSON.stringify(noteFilter)}|${jumpDate ? dayKey(jumpDate) : "latest"}`}
              filter={noteFilter}
              today={today}
              jumpDate={jumpDate}
              onBackToLatest={() => setJumpDate(null)}
              onNotesChanged={() => setChanges((n) => n + 1)}
            />
          )}
          {view === "week" && <WeekView filter={noteFilter} today={today} onPickDay={pickDay} />}
          {view === "month" && <MonthView filter={noteFilter} today={today} onPickDay={pickDay} />}
        </div>
      </div>
    </div>
  );
}
