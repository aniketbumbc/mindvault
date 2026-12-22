import { TargetIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { GoalsSummary } from "@/lib/types";
import { DashboardCard } from "./DashboardCard";

export function GoalsCard({ goals }: { goals: GoalsSummary }) {
  return (
    <DashboardCard title="Goals" Icon={TargetIcon} footer={<Button>Start check-in</Button>}>
      <div className="mb-4 flex flex-wrap items-center gap-2.5 text-[13px] text-ink-2">
        {goals.checkInLabel}
        <span className="rounded-full bg-accent/12 px-2.5 py-0.5 text-xs font-medium text-accent">
          {goals.dueLabel}
        </span>
      </div>
      <ul className="flex flex-col gap-4">
        {goals.goals.map((goal) => (
          <li key={goal.id} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="text-ink">{goal.title}</span>
              <span className="flex-none text-ink-2">{goal.progressLabel}</span>
            </div>
            <ProgressBar value={goal.progress} label={goal.title} />
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
