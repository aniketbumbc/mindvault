"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

const field =
  "h-10 w-full rounded-[10px] border border-line-2 bg-card px-3 text-base text-ink outline-none placeholder:text-ink-3 focus:border-accent/60 md:text-sm";

/** Create or rename a goal: just its name. */
export function GoalForm({
  initialTitle = "",
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initialTitle?: string;
  submitLabel: string;
  onSubmit: (title: string) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const valid = title.trim() !== "";

  function submit(e: FormEvent) {
    e.preventDefault();
    if (valid) onSubmit(title.trim());
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-2">
        Goal
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Run a half marathon"
          maxLength={80}
          className={field}
        />
      </label>

      <div className="flex justify-end gap-2 pt-1">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={!valid} className="disabled:opacity-50">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
