"use client";

import { CalendarIcon, ChevronDownIcon } from "@/components/icons";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Switch } from "@/components/ui/Switch";
import { parseDayKey } from "@/lib/dates";
import type { AskScope, TimelineView } from "@/lib/types";

export interface TimelineFilterState {
  kind: "all" | "text" | "drawing";
  tag: string; // "" = all tags
  bookmarkedOnly: boolean;
  scope: AskScope;
}

export const DEFAULT_FILTERS: TimelineFilterState = { kind: "all", tag: "", bookmarkedOnly: false, scope: "workspace" };

const VIEWS: { value: TimelineView; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

const KINDS: { value: TimelineFilterState["kind"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "text", label: "Text" },
  { value: "drawing", label: "Drawing" },
];

const SCOPES: { value: AskScope; label: string }[] = [
  { value: "workspace", label: "This workspace" },
  { value: "both", label: "Both" },
];

const pill = "h-9 rounded-full border border-accent/25 bg-card text-[12px] font-medium text-ink-2";

interface TimelineFiltersProps {
  view: TimelineView;
  onViewChange: (view: TimelineView) => void;
  filters: TimelineFilterState;
  onFiltersChange: (patch: Partial<TimelineFilterState>) => void;
  tags: string[];
  /** "YYYY-MM-DD" max for the date picker (today). */
  maxDate: string;
  onJump: (day: Date) => void;
}

/**
 * Row 1: view switch + jump to date.
 * Row 2: filters (swipeable row on mobile, wraps on md+).
 */
export function TimelineFilters({
  view,
  onViewChange,
  filters,
  onFiltersChange,
  tags,
  maxDate,
  onJump,
}: TimelineFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl options={VIEWS} value={view} onChange={onViewChange} />
        <label className={`${pill} relative inline-flex cursor-pointer items-center gap-2 pr-3 pl-3.5`}>
          <CalendarIcon size={15} className="text-accent-strong" />
          Jump to date
          {/* Invisible native picker over the pill: opens the OS date picker on tap. */}
          <input
            type="date"
            max={maxDate}
            aria-label="Jump to date"
            onClick={(e) => e.currentTarget.showPicker?.()}
            onChange={(e) => e.target.value && onJump(parseDayKey(e.target.value))}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] *:flex-none md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
        <SegmentedControl
          options={KINDS}
          value={filters.kind}
          onChange={(kind) => onFiltersChange({ kind })}
        />
        <label className={`${pill} relative inline-flex items-center`}>
          <span className="sr-only">Tag</span>
          <select
            value={filters.tag}
            onChange={(e) => onFiltersChange({ tag: e.target.value })}
            className="h-full cursor-pointer appearance-none rounded-full bg-transparent pr-9 pl-4 outline-none"
          >
            <option value="">All tags</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={14} className="pointer-events-none absolute right-3.5 text-accent-strong" />
        </label>
        <Switch
          label="Bookmarked only"
          checked={filters.bookmarkedOnly}
          onChange={(bookmarkedOnly) => onFiltersChange({ bookmarkedOnly })}
        />
        <SegmentedControl
          options={SCOPES}
          value={filters.scope}
          onChange={(scope) => onFiltersChange({ scope })}
        />
      </div>
    </div>
  );
}
