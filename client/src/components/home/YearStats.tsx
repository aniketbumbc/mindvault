import type { ComponentType } from "react";
import { CalendarIcon, StarIcon } from "@/components/icons";
import type { YearStats as Stats } from "@/lib/types";

function StatItem({ Icon, value, label }: { Icon: ComponentType<{ size?: number }>; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3.5">
      <span className="flex text-star">
        <Icon size={26} />
      </span>
      <div>
        <div className="font-serif text-[28px] leading-none text-ink md:text-[34px]">{value}</div>
        <div className="mt-0.5 font-serif text-[15px] text-ink-3">{label}</div>
      </div>
    </div>
  );
}

/** A row under the heatmap on small screens, a column beside it on xl. */
export function YearStats({ stats }: { stats: Stats }) {
  return (
    <div className="flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-4 xl:min-w-[170px] xl:flex-col xl:gap-[22px] xl:border-0 xl:pt-0">
      <StatItem Icon={StarIcon} value={stats.wins} label="wins this year" />
      <StatItem Icon={CalendarIcon} value={stats.daysLogged} label="days logged" />
    </div>
  );
}
