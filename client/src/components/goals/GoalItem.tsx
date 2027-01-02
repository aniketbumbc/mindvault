"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/icons";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Goal } from "@/lib/types";
import { GoalForm } from "./GoalForm";

interface GoalItemProps {
  goal: Goal;
  onChange: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

/** One goal: tick to mark done, edit name, delete. */
export function GoalItem({ goal, onChange, onDelete }: GoalItemProps) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function update(patch: Partial<Goal>) {
    onChange({ ...goal, ...patch, updatedAt: new Date().toISOString() });
  }

  if (editing) {
    return (
      <li className="rounded-[18px] border border-accent/40 bg-surface p-4 shadow-card md:p-5">
        <GoalForm
          initialTitle={goal.title}
          submitLabel="Save"
          onSubmit={(title) => {
            update({ title });
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 rounded-[18px] border border-surface-line bg-surface p-4 shadow-card md:px-5">
      <GoalTick done={goal.done} title={goal.title} onToggle={() => update({ done: !goal.done })} />
      <h3
        className={`min-w-0 flex-1 font-serif text-[17px] leading-snug ${
          goal.done ? "text-ink-3 line-through decoration-ink-3/50" : "text-ink"
        }`}
      >
        {goal.title}
      </h3>

      <div className="flex flex-none items-center gap-1">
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

      <ConfirmDialog
        open={confirmingDelete}
        onConfirm={() => {
          setConfirmingDelete(false);
          onDelete(goal);
        }}
        onCancel={() => setConfirmingDelete(false)}
      >
        <p className="line-clamp-3">
          You want to delete this goal <q className="font-medium text-ink">{goal.title}</q>
        </p>
      </ConfirmDialog>
    </li>
  );
}

/** Round tick button: empty circle when open, filled with a check when done. */
export function GoalTick({ done, title, onToggle }: { done: boolean; title: string; onToggle: () => void }) {
  const label = done ? `Mark “${title}” as not done` : `Mark “${title}” as done`;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      title={label}
      onClick={onToggle}
      className={`flex h-6 w-6 flex-none cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
        done ? "border-accent bg-accent text-white" : "border-line-2 text-transparent hover:border-accent hover:text-accent/40"
      }`}
    >
      <CheckIcon size={13} />
    </button>
  );
}
