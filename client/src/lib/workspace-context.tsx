"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AppLoader } from "@/components/layout/AppLoader";
import type { Workspace } from "./types";
import { isPersonalOnlyPath } from "./workspace-routes";

interface WorkspaceContextValue {
  workspace: Workspace;
  setWorkspace: (ws: Workspace) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/** How long the switch overlay shows (matches the app-loader-fade animation). */
const SWITCH_MS = 750;

const LABEL: Record<Workspace, string> = { work: "Work", personal: "Personal" };

/**
 * Holds the active workspace and renders the app shell with
 * `data-workspace`, which switches the accent colours (see globals.css).
 * Switching shows the Manova loader briefly while the new workspace loads behind it.
 * Personal-only pages (Goals, Ideas): opening one starts in Personal, and switching
 * to Work from one goes to Work Home.
 */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [workspace, setWorkspaceState] = useState<Workspace>(() =>
    isPersonalOnlyPath(pathname) ? "personal" : "work",
  );
  // Bumped on every switch so the overlay restarts its animation; null = hidden.
  const [switchId, setSwitchId] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const setWorkspace = useCallback(
    (ws: Workspace) => {
      if (ws === workspace) return;
      setWorkspaceState(ws);
      if (ws === "work" && isPersonalOnlyPath(pathname)) router.push("/"); // Work has no Goals / Ideas
      setSwitchId((id) => (id ?? 0) + 1);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setSwitchId(null), SWITCH_MS);
    },
    [workspace, pathname, router],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <WorkspaceContext.Provider value={{ workspace, setWorkspace }}>
      <div data-workspace={workspace} className="flex min-h-screen flex-col bg-bg lg:flex-row">
        {children}

        {switchId !== null && (
          <div
            key={switchId}
            aria-busy="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 backdrop-blur-sm"
            style={{ animation: `app-loader-fade ${SWITCH_MS}ms ease-out forwards` }}
          >
            <AppLoader label={`Switching to ${LABEL[workspace]}…`} />
          </div>
        )}
      </div>
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceShell>");
  return ctx;
}
