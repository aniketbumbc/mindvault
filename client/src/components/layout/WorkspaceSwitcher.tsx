"use client";

import { useWorkspace } from "@/lib/workspace-context";
import type { Workspace } from "@/lib/types";

const WORKSPACES: { value: Workspace; label: string; dot: string; text: string }[] = [
  { value: "work", label: "Work", dot: "bg-work", text: "text-work" },
  { value: "personal", label: "Personal", dot: "bg-personal", text: "text-personal" },
];

export function WorkspaceSwitcher() {
  const { workspace, setWorkspace } = useWorkspace();

  return (
    <div className="flex gap-1.5" role="group" aria-label="Workspace">
      {WORKSPACES.map((ws) => {
        const selected = ws.value === workspace;
        return (
          <button
            key={ws.value}
            type="button"
            aria-pressed={selected}
            onClick={() => setWorkspace(ws.value)}
            className={`inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium ${
              selected ? "border-line-2 bg-card text-ink" : `border-transparent bg-transparent ${ws.text}`
            }`}
          >
            <span className={`h-3 w-3 rounded-full ${ws.dot}`} />
            {ws.label}
          </button>
        );
      })}
    </div>
  );
}
