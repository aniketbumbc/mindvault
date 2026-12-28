import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";
import type { WeekSummary } from "@/lib/notes-store";

/** This week in numbers: notes, bookmarks and streak. The day-by-day view is WeekCalendar. */
export function WeekStrip({ week }: { week: WeekSummary }) {
  return (
    <section className="rounded-[24px] border border-surface-line bg-surface p-5 shadow-card md:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-[-0.01em] text-ink">
          <span className="brand-title">This week</span>
        </h2>
        <Link
          href="/timeline?view=week"
          className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
        >
          Open in Timeline
          <ChevronRightIcon size={15} />
        </Link>
      </div>
      <dl className="grid grid-cols-3 gap-2.5">
        <Stat value={week.notes} label={week.notes === 1 ? "note" : "notes"} />
        <Stat value={week.bookmarks} label={week.bookmarks === 1 ? "bookmark" : "bookmarks"} />
        <Stat value={week.streak} label={week.streak === 1 ? "day streak" : "days streak"} />
      </dl>
    </section>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col rounded-[16px] bg-panel px-3.5 py-3">
      <dt className="sr-only">{label}</dt>
      <dd className="text-[25px] leading-none font-bold tracking-[-0.02em] text-ink">{value}</dd>
      <span className="mt-1.5 text-xs text-ink-3" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
