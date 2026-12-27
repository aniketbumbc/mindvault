"use client";

import { useWorkspace } from "@/lib/workspace-context";
import type { Workspace } from "@/lib/types";

const WORKSPACES: { value: Workspace; label: string; dot: string; text: string }[] = [
  { value: "work", label: "Work", dot: "bg-work", text: "text-work" },
  { value: "personal", label: "Personal", dot: "bg-personal", text: "text-personal" },
];

/** `pills` (mobile drawer): outlined pills. `toggle` (top bar): a capsule with a dark selected tab. */
export function WorkspaceSwitcher({ variant = "pills" }: { variant?: "pills" | "toggle" }) {
  const { workspace, setWorkspace } = useWorkspace();
  const toggle = variant === "toggle";

  return (
    <div
      className={toggle ? "flex gap-1 rounded-full border border-line bg-card p-1 shadow-card" : "flex gap-1.5"}
      role="group"
      aria-label="Workspace"
    >
      {WORKSPACES.map((ws) => {
        const selected = ws.value === workspace;
        return (
          <button
            key={ws.value}
            type="button"
            aria-pressed={selected}
            onClick={() => setWorkspace(ws.value)}
            className={
              toggle
                ? `inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                    selected ? "bg-ink text-white" : "text-ink-2 hover:bg-panel"
                  }`
                : `inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium ${
                    selected ? "border-line-2 bg-card text-ink" : `border-transparent bg-transparent ${ws.text}`
                  }`
            }
          >
            <span className={`rounded-full ${toggle ? "h-2 w-2" : "h-3 w-3"} ${ws.dot}`} />
            {ws.label}
          </button>
        );
      })}
    </div>
  );
}
