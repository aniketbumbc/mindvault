import type { ReactNode } from "react";
import Link from "next/link";
import { HEAT_LEVELS, heatLevel } from "@/components/ui/heat";
import { dayKey } from "@/lib/dates";
import type { WeekSummary } from "@/lib/notes-store";

const RING_SIZE = 48;
const STROKE = 4;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** How full and what colour a day's ring is, by its note count (same scale as the Timeline heat map). */
function ringLevel(count: number): { fill: number; color: string } {
  const { fill, stroke } = HEAT_LEVELS[heatLevel(count)];
  return { fill, color: stroke };
}

/**
 * Mon–Sun calendar. Each day's ring fills by its note count: 1–3 yellow ¼, 4–7 green ½, 8–12 orange ¾, 13+ red full.
 * The row is one card; today is the grey box. Past days link to that day in Timeline.
 */
export function WeekCalendar({ week, today }: { week: WeekSummary; today: Date }) {
  const todayKey = dayKey(today);

  return (
    <ol className="grid grid-cols-7 gap-0.5 rounded-[24px] border border-surface-line bg-surface p-1.5 shadow-card sm:gap-1 sm:p-2 md:gap-2 md:p-3">
      {week.days.map(({ date, count }) => {
        const key = dayKey(date);
        const isToday = key === todayKey;
        const future = date > today && !isToday;
        const weekday = date.toLocaleDateString("en-GB", { weekday: "short" });
        const label = `${date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}: ${count} ${count === 1 ? "note" : "notes"}`;

        const body = (
          <>
            <span className={`text-[11px] font-semibold md:text-[12px] ${isToday ? "text-accent" : "text-ink-3"}`}>
              <span className="md:hidden">{weekday[0]}</span>
              <span className="hidden md:inline">{weekday}</span>
            </span>
            <Ring {...ringLevel(count)} active={isToday}>
              {date.getDate()}
            </Ring>
            <span className="text-[10px] text-ink-3">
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

        const box = `flex flex-col items-center gap-2 rounded-full px-0.5 py-3 sm:px-2 sm:py-4 md:gap-2.5 md:px-3 md:py-5 ${
          isToday ? "bg-panel ring-1 ring-line-2" : ""
        }`;

        return (
          <li key={key} className={`flex min-w-0 justify-center ${future ? "opacity-45" : ""}`}>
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
                className={`${box} ${isToday ? "" : "hover:bg-panel/60"}`}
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

function Ring({
  fill: filled,
  color,
  active,
  children,
}: {
  fill: number;
  color: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <span className="relative flex h-9 w-9 items-center justify-center sm:h-10 sm:w-10 md:h-12 md:w-12">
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
            className={color}
          />
        )}
      </svg>
      <span className={`relative text-[12px] font-bold sm:text-[13px] md:text-[14px] ${active ? "text-accent" : "text-ink"}`}>
        {children}
      </span>
    </span>
  );
}
