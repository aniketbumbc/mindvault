"use client";

import { useState, type ReactNode } from "react";
import { CheckIcon, PlusIcon } from "@/components/icons";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { dueLabel } from "@/lib/dates";
import { goalProgress, goalProgressLabel, isGoalDone } from "@/lib/goals-store";
import type { Goal } from "@/lib/types";
import { GoalForm, type GoalFormValues } from "./GoalForm";

const DUE_TONE = { normal: "text-ink-3", soon: "text-accent", overdue: "text-star font-medium" } as const;

/** −/+ move by 5 for percentage goals, 1 otherwise. */
const stepFor = (goal: Goal) => (goal.unit === "%" ? 5 : 1);

interface GoalItemProps {
  goal: Goal;
  /** null until goals have loaded in the browser (due countdowns depend on today). */
  today: Date | null;
  onChange: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

/** One goal: progress, −/+ to update it, due date, edit / delete. */
export function GoalItem({ goal, today, onChange, onDelete }: GoalItemProps) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const done = isGoalDone(goal);
  const due = goal.dueDate && today && !done ? dueLabel(goal.dueDate, today) : null;

  function update(patch: Partial<Goal>) {
    onChange({ ...goal, ...patch, updatedAt: new Date().toISOString() });
  }

  function step(direction: 1 | -1) {
    const next = goal.current + direction * stepFor(goal);
    update({ current: Math.min(goal.target, Math.max(0, next)) });
  }

  if (editing) {
    return (
      <li className="rounded-[18px] border border-accent/40 bg-surface p-4 shadow-card md:p-5">
        <GoalForm
          initial={goal}
          submitLabel="Save"
          onSubmit={(values: GoalFormValues) => {
            update(values);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="rounded-[18px] border border-surface-line bg-surface p-4 shadow-card md:p-5">
      <div className="flex items-start gap-3">
        {done && (
          <span className="mt-1 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-accent text-white">
            <CheckIcon size={12} />
          </span>
        )}
        <h3 className={`min-w-0 flex-1 font-serif text-[17px] leading-snug ${done ? "text-ink-2" : "text-ink"}`}>
          {goal.title}
        </h3>
        <span className="flex-none pt-1 text-sm text-ink-2">{goalProgressLabel(goal)}</span>
      </div>

      <div className="mt-3">
        <ProgressBar value={goalProgress(goal)} label={goal.title} />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className={`text-xs ${done ? "text-accent font-medium" : due ? DUE_TONE[due.tone] : "text-ink-3"}`}>
          {done ? "Completed" : (due?.text ?? (goal.dueDate ? "" : "No due date"))}
        </span>

        <div className="flex items-center gap-1">
          {!done && (
            <>
              <StepButton label={`Decrease by ${stepFor(goal)}`} onClick={() => step(-1)} disabled={goal.current <= 0}>
                <span className="text-base leading-none">−</span>
              </StepButton>
              <StepButton label={`Increase by ${stepFor(goal)}`} onClick={() => step(1)}>
                <PlusIcon size={14} />
              </StepButton>
            </>
          )}
          {done && (
            <button
              type="button"
              onClick={() => update({ current: Math.max(0, goal.target - stepFor(goal)) })}
              className="cursor-pointer px-2 text-xs font-medium text-ink-2 hover:text-ink"
            >
              Reopen
            </button>
          )}
          <span className="mx-1 h-4 w-px bg-line-2" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="cursor-pointer px-2 text-xs font-medium text-ink-2 hover:text-ink"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="cursor-pointer px-2 text-xs text-ink-3 hover:text-star"
          >
            Delete
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmingDelete}
        title={`Delete “${goal.title}”?`}
        confirmLabel="Delete goal"
        onConfirm={() => {
          setConfirmingDelete(false);
          onDelete(goal);
        }}
        onCancel={() => setConfirmingDelete(false)}
      >
        This goal and its progress ({goalProgressLabel(goal)}) will be deleted. You can&apos;t undo this.
      </ConfirmDialog>
    </li>
  );
}

function StepButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-line-2 bg-card text-ink-2 hover:bg-panel disabled:cursor-default disabled:opacity-40"
    >
      {children}
    </button>
  );
}
