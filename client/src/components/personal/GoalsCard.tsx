"use client";

import { TargetIcon } from "@/components/icons";
import { SectionLoader } from "@/components/layout/AppLoader";
import { useGoals } from "@/components/goals/useGoals";
import { ButtonLink } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { goalProgress, goalProgressLabel, isGoalDone } from "@/lib/goals-store";
import type { GoalsCheckIn } from "@/lib/types";
import { DashboardCard } from "./DashboardCard";

const SHOWN = 3;

/** Top active goals (soonest due first), linking to the Goals page. */
export function GoalsCard({ checkIn }: { checkIn: GoalsCheckIn }) {
  const { goals, loaded } = useGoals();
  const active = goals
    .filter((g) => !isGoalDone(g))
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));

  return (
    <DashboardCard
      title="Goals"
      Icon={TargetIcon}
      footer={<ButtonLink href="/goals">All goals{goals.length > 0 && ` (${goals.length})`}</ButtonLink>}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2.5 text-[12px] text-ink-2">
        {checkIn.checkInLabel}
        <span className="rounded-full bg-accent/12 px-2.5 py-0.5 text-xs font-medium text-accent">
          {checkIn.dueLabel}
        </span>
      </div>
      {!loaded ? (
        <SectionLoader label="Loading goals" />
      ) : active.length === 0 ? (
        <p className="text-sm text-ink-3">No active goals. Add one on the Goals page.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {active.slice(0, SHOWN).map((goal) => (
            <li key={goal.id} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-[12px]">
                <span className="text-ink">{goal.title}</span>
                <span className="flex-none text-ink-2">{goalProgressLabel(goal)}</span>
              </div>
              <ProgressBar value={goalProgress(goal)} label={goal.title} />
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
