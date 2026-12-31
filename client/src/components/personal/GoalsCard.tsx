"use client";

import { TargetIcon } from "@/components/icons";
import { SectionLoader } from "@/components/layout/AppLoader";
import { GoalTick } from "@/components/goals/GoalItem";
import { useGoals } from "@/components/goals/useGoals";
import { ButtonLink } from "@/components/ui/Button";
import { DashboardCard } from "./DashboardCard";

const SHOWN = 3;

/** First few active goals, each with a tick to mark it done; links to the Goals page. */
export function GoalsCard() {
  const { goals, loaded, change } = useGoals();
  const active = goals.filter((g) => !g.done);
  const doneCount = goals.length - active.length;

  return (
    <DashboardCard
      title="Goals"
      Icon={TargetIcon}
      footer={<ButtonLink href="/goals">All goals{goals.length > 0 && ` (${goals.length})`}</ButtonLink>}
    >
      {loaded && goals.length > 0 && (
        <p className="mb-4 text-[12px] text-ink-2">
          {active.length} active · {doneCount} done
        </p>
      )}
      {!loaded ? (
        <SectionLoader label="Loading goals" />
      ) : active.length === 0 ? (
        <p className="text-sm text-ink-3">No active goals. Add one on the Goals page.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {active.slice(0, SHOWN).map((goal) => (
            <li key={goal.id} className="flex items-center gap-3">
              <GoalTick
                done={false}
                title={goal.title}
                onToggle={() => change({ ...goal, done: true, updatedAt: new Date().toISOString() })}
              />
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{goal.title}</span>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
