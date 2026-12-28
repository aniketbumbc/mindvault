"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Workspace } from "./types";

interface WorkspaceContextValue {
  workspace: Workspace;
  setWorkspace: (ws: Workspace) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/**
 * Holds the active workspace and renders the app shell with
 * `data-workspace`, which switches the accent colours (see globals.css).
 */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<Workspace>("work");

  return (
    <WorkspaceContext.Provider value={{ workspace, setWorkspace }}>
      <div data-workspace={workspace} className="flex min-h-screen flex-col bg-bg lg:flex-row">
        {children}
      </div>
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceShell>");
  return ctx;
}
