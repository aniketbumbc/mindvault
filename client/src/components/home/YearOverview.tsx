import { Card } from "@/components/ui/Card";
import type { HeatLevel, YearStats as Stats } from "@/lib/types";
import { ActivityHeatmap } from "./ActivityHeatmap";
import { YearStats } from "./YearStats";

interface YearOverviewProps {
  heatmap: HeatLevel[];
  todayIndex: number;
  stats: Stats;
}

/**
 * Heatmap and stats sit side by side on wide screens (xl+).
 * Narrower, they stack: stats move below the heatmap in a row.
 */
export function YearOverview({ heatmap, todayIndex, stats }: YearOverviewProps) {
  return (
    <Card className="mx-4 flex flex-col gap-5 px-4 py-5 md:mx-10 md:px-7 md:py-[22px] xl:flex-row xl:items-center xl:gap-7">
      <ActivityHeatmap cells={heatmap} todayIndex={todayIndex} />
      <div className="hidden w-px self-stretch bg-line-2 xl:block" />
      <YearStats stats={stats} />
    </Card>
  );
}
