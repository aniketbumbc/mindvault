"use client";

import { useState } from "react";
import { ChevronDownIcon, PinIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Tag } from "@/components/ui/Tag";
import { relativeTime } from "@/lib/dates";
import type { Idea, IdeaStatus } from "@/lib/types";

export const STATUS_LABEL: Record<IdeaStatus, string> = { new: "New", exploring: "Exploring", parked: "Parked" };

const STATUS_STYLE: Record<IdeaStatus, string> = {
  new: "bg-accent/12 text-accent",
  exploring: "bg-star/12 text-star",
  parked: "bg-line text-ink-3",
};

interface IdeaItemProps {
  idea: Idea;
  /** null until ideas have loaded in the browser ("2 days ago" depends on now). */
  now: Date | null;
  onChange: (idea: Idea) => void;
  onDelete: (idea: Idea) => void;
}

/** One idea: pin, text, tags, age, status, edit / delete. */
export function IdeaItem({ idea, now, onChange, onDelete }: IdeaItemProps) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [text, setText] = useState(idea.text);
  const [tagsText, setTagsText] = useState(idea.tags.join(", "));

  function update(patch: Partial<Idea>) {
    onChange({ ...idea, ...patch, updatedAt: new Date().toISOString() });
  }

  function saveEdit() {
    const value = text.trim();
    if (!value) return;
    const tags = [
      ...new Set(
        tagsText
          .split(",")
          .map((t) => t.trim().replace(/^#/, "").toLowerCase())
          .filter(Boolean),
      ),
    ];
    update({ text: value, tags });
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="rounded-[18px] border border-accent/40 bg-surface p-4 shadow-card">
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          aria-label="Idea"
          className="w-full resize-none bg-transparent font-serif text-[16px] leading-snug text-ink outline-none"
        />
        <label className="mt-2 flex items-center gap-3 border-t border-line pt-3 text-xs text-ink-3">
          Tags
          <input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="writing, side-project"
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 md:text-sm"
          />
        </label>
        <div className="mt-3 flex justify-end gap-2">
          <Button
            onClick={() => {
              setText(idea.text);
              setTagsText(idea.tags.join(", "));
              setEditing(false);
            }}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={saveEdit} disabled={!text.trim()} className="disabled:opacity-50">
            Save
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li
      className={`rounded-[18px] border bg-surface px-4 py-3.5 shadow-card ${
        idea.pinned ? "border-accent/35" : "border-surface-line"
      } ${idea.status === "parked" ? "opacity-75" : ""}`}
    >
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 pt-1 font-serif text-[16px] leading-snug whitespace-pre-wrap text-ink">
          {idea.text}
        </p>
        <button
          type="button"
          onClick={() => update({ pinned: !idea.pinned })}
          aria-pressed={Boolean(idea.pinned)}
          aria-label={idea.pinned ? "Unpin" : "Pin to top"}
          title={idea.pinned ? "Unpin" : "Pin to top"}
          className={`flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-[10px] hover:bg-ink/5 ${
            idea.pinned ? "text-accent" : "text-line-2 hover:text-ink-3"
          }`}
        >
          <PinIcon size={17} fill={idea.pinned ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        {idea.tags.length > 0 && (
          <span className="flex flex-wrap gap-1.5">
            {idea.tags.map((t) => (
              <Tag key={t} label={t} />
            ))}
          </span>
        )}
        {now && <span className="text-xs text-ink-3">{relativeTime(idea.createdAt, now)}</span>}

        <div className="ml-auto flex items-center gap-1">
          <label className={`relative inline-flex items-center rounded-full ${STATUS_STYLE[idea.status]}`}>
            <span className="sr-only">Status</span>
            <select
              value={idea.status}
              onChange={(e) => update({ status: e.target.value as IdeaStatus })}
              className="h-7 cursor-pointer appearance-none rounded-full bg-transparent pr-7 pl-3 text-xs font-medium outline-none"
            >
              {(Object.keys(STATUS_LABEL) as IdeaStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
            <ChevronDownIcon size={12} className="pointer-events-none absolute right-2.5" />
          </label>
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
        title="Delete this idea?"
        confirmLabel="Delete idea"
        onConfirm={() => {
          setConfirmingDelete(false);
          onDelete(idea);
        }}
        onCancel={() => setConfirmingDelete(false)}
      >
        <q className="line-clamp-2 font-medium text-ink">{idea.text}</q>
        <p className="mt-1.5">This idea will be deleted. You can&apos;t undo this.</p>
      </ConfirmDialog>
    </li>
  );
}
