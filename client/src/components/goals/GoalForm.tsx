"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import type { Goal } from "@/lib/types";

export type GoalFormValues = Pick<Goal, "title" | "current" | "target" | "unit" | "dueDate">;

const UNIT_SUGGESTIONS = ["books", "km", "hours", "times", "units", "%"];

const field =
  "h-10 w-full rounded-[10px] border border-line-2 bg-card px-3 text-base text-ink outline-none placeholder:text-ink-3 focus:border-accent/60 md:text-sm";

/** Create or edit a goal. */
export function GoalForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: GoalFormValues;
  submitLabel: string;
  onSubmit: (values: GoalFormValues) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [target, setTarget] = useState(String(initial?.target ?? ""));
  const [current, setCurrent] = useState(String(initial?.current ?? 0));
  const [unit, setUnit] = useState(initial?.unit ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");

  const targetNum = Number(target);
  const currentNum = Number(current);
  const valid = title.trim() !== "" && targetNum > 0 && currentNum >= 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSubmit({
      title: title.trim(),
      target: targetNum,
      current: currentNum,
      unit: unit.trim(),
      dueDate: dueDate || undefined,
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-2">
        Goal
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Read 24 books"
          maxLength={80}
          className={field}
        />
      </label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-2">
          Progress
          <input type="number" min={0} inputMode="decimal" value={current} onChange={(e) => setCurrent(e.target.value)} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-2">
          Target
          <input
            type="number"
            min={1}
            inputMode="decimal"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="24"
            className={field}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-2">
          Unit
          <input
            list="goal-units"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="books"
            maxLength={20}
            className={field}
          />
          <datalist id="goal-units">
            {UNIT_SUGGESTIONS.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-2">
          Due date <span className="sr-only">(optional)</span>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={field} />
        </label>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={!valid} className="disabled:opacity-50">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
