import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";
import { HEAT_CLASS, heatLevel } from "@/components/ui/heat";
import { dayKey } from "@/lib/dates";
import type { WeekSummary } from "@/lib/notes-store";

/**
 * This week at a glance: notes / wins / streak + a Mon–Sun bar linking into Timeline.
 * `compact` stacks everything for a narrow column.
 */
export function WeekStrip({ week, today, compact = false }: { week: WeekSummary; today: Date; compact?: boolean }) {
  return (
    <section className="rounded-[18px] border border-line bg-card p-5 shadow-card md:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-ink">This week</h2>
        <Link
          href="/timeline?view=week"
          className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
        >
          Open in Timeline
          <ChevronRightIcon size={15} />
        </Link>
      </div>

      <div className={`flex flex-col gap-5 ${compact ? "" : "md:flex-row md:items-center md:gap-8"}`}>
        <dl className={`grid grid-cols-3 gap-3 ${compact ? "" : "md:flex md:gap-8"}`}>
          <Stat value={week.notes} label={week.notes === 1 ? "note" : "notes"} />
          <Stat value={week.wins} label={week.wins === 1 ? "win" : "wins"} />
          <Stat value={week.streak} label={week.streak === 1 ? "day streak" : "days streak"} />
        </dl>

        <ol className="grid flex-1 grid-cols-7 gap-1.5 md:gap-2">
          {week.days.map(({ date, count }) => {
            const key = dayKey(date);
            const isToday = key === dayKey(today);
            const future = date > today;
            const name = date.toLocaleDateString("en-GB", { weekday: "short" });
            const label = `${name}: ${count} ${count === 1 ? "note" : "notes"}`;
            const square = (
              <>
                <span className={`text-[11px] ${isToday ? "font-semibold text-accent" : "text-ink-3"}`}>
                  {name[0]}
                </span>
                <span
                  className={`flex aspect-square w-full max-w-11 items-center justify-center rounded-lg text-xs font-medium ${
                    HEAT_CLASS[heatLevel(count)]
                  } ${count >= 2 ? "text-white" : "text-ink-2"} ${
                    isToday ? "outline-2 outline-offset-2 outline-ink" : ""
                  }`}
                >
                  {count > 0 ? count : ""}
                </span>
              </>
            );
            return (
              <li key={key} className={future ? "opacity-40" : ""}>
                {future ? (
                  <span className="flex flex-col items-center gap-1.5" aria-label={label}>
                    {square}
                  </span>
                ) : (
                  <Link
                    href={`/timeline?date=${key}`}
                    aria-label={label}
                    title={label}
                    className="flex flex-col items-center gap-1.5 rounded-lg hover:opacity-80"
                  >
                    {square}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col">
      <dt className="sr-only">{label}</dt>
      <dd className="font-serif text-[30px] leading-none text-ink">{value}</dd>
      <span className="mt-1 text-xs text-ink-3" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
