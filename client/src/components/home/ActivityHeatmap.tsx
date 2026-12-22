import type { HeatLevel } from "@/lib/types";
import { ScrollToEnd } from "@/components/ui/ScrollToEnd";

const WEEKS = 51;

// Grid column (1-based) where each month label starts.
const MONTHS: [string, number][] = [
  ["Jan", 1], ["Feb", 5], ["Mar", 9], ["Apr", 14], ["May", 18], ["Jun", 23],
  ["Jul", 27], ["Aug", 31], ["Sep", 36], ["Oct", 40], ["Nov", 44], ["Dec", 49],
];

const LEVEL_CLASS = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3"] as const;

const gridCols = { gridTemplateColumns: `repeat(${WEEKS}, minmax(0, 1fr))` };

interface ActivityHeatmapProps {
  cells: HeatLevel[];
  todayIndex: number;
}

/**
 * On narrow screens the grid keeps a minimum width (cells stay tappable-size)
 * and scrolls sideways, starting scrolled to today.
 */
export function ActivityHeatmap({ cells, todayIndex }: ActivityHeatmapProps) {
  return (
    <ScrollToEnd className="min-w-0 flex-1" aria-label="Activity this year">
      <div className="flex min-w-[660px] flex-col gap-2.5 pr-1 pb-1">
        <div className="grid gap-[3px] font-serif text-sm text-ink" style={gridCols}>
          {MONTHS.map(([name, col]) => (
            <span key={name} className="whitespace-nowrap" style={{ gridColumn: `${col} / span 3` }}>
              {name}
            </span>
          ))}
        </div>
        <div className="grid grid-flow-col grid-rows-[repeat(5,15px)] gap-[3px]" style={gridCols}>
          {cells.map((level, i) =>
            level === null ? (
              <span key={i} />
            ) : (
              <span
                key={i}
                className={`rounded-[3px] ${LEVEL_CLASS[level]} ${
                  i === todayIndex ? "outline-2 outline-offset-1 outline-ink" : ""
                }`}
              />
            ),
          )}
        </div>
      </div>
    </ScrollToEnd>
  );
}
