import type { ReactNode } from "react";
import Link from "next/link";
import { dayKey } from "@/lib/dates";
import type { WeekSummary } from "@/lib/notes-store";

const RING_SIZE = 48;
const STROKE = 4;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Mon–Sun calendar. Each day's ring fills with its note count (the busiest day is a full ring).
 * Today sits in a raised card. Past days link to that day in Timeline.
 */
export function WeekCalendar({ week, today }: { week: WeekSummary; today: Date }) {
  const todayKey = dayKey(today);
  const busiest = Math.max(1, ...week.days.map((d) => d.count));

  return (
    <ol className="grid grid-cols-7 gap-1.5 md:gap-3">
      {week.days.map(({ date, count }) => {
        const key = dayKey(date);
        const isToday = key === todayKey;
        const future = date > today && !isToday;
        const weekday = date.toLocaleDateString("en-GB", { weekday: "short" });
        const label = `${date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}: ${count} ${count === 1 ? "note" : "notes"}`;

        const body = (
          <>
            <span className={`text-[12px] font-semibold md:text-[13px] ${isToday ? "text-accent" : "text-ink-3"}`}>
              <span className="md:hidden">{weekday[0]}</span>
              <span className="hidden md:inline">{weekday}</span>
            </span>
            <Ring progress={count / busiest} active={isToday}>
              {date.getDate()}
            </Ring>
            <span className="text-[11px] text-ink-3">
              {count > 0 ? (
                <>
                  {count}
                  <span className="hidden md:inline"> {count === 1 ? "note" : "notes"}</span>
                </>
              ) : (
                "–"
              )}
            </span>
          </>
        );

        const box = `flex flex-col items-center gap-2 rounded-[18px] px-1 py-3 md:py-4 ${
          isToday ? "border border-line bg-card shadow-card" : "border border-transparent"
        }`;

        return (
          <li key={key} className={future ? "opacity-45" : ""}>
            {future ? (
              <span className={box} aria-label={label}>
                {body}
              </span>
            ) : (
              <Link
                href={`/timeline?date=${key}`}
                aria-label={label}
                aria-current={isToday ? "date" : undefined}
                title={label}
                className={`${box} ${isToday ? "" : "hover:border-line hover:bg-card/60"}`}
              >
                {body}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Ring({ progress, active, children }: { progress: number; active: boolean; children: ReactNode }) {
  const filled = Math.min(1, Math.max(0, progress));
  return (
    <span className="relative flex h-10 w-10 items-center justify-center md:h-12 md:w-12">
      <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RADIUS} fill="none" strokeWidth={STROKE} className="stroke-line" />
        {filled > 0 && (
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - filled)}
            className="stroke-accent"
          />
        )}
      </svg>
      <span className={`relative text-[14px] font-bold md:text-[15px] ${active ? "text-accent" : "text-ink"}`}>
        {children}
      </span>
    </span>
  );
}
