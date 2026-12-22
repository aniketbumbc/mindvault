"use client";

import type { ReactNode } from "react";
import { useWorkspace } from "@/lib/workspace-context";

/** Shows the home page of the active workspace. Both are rendered on the server. */
export function WorkspaceHome({ work, personal }: { work: ReactNode; personal: ReactNode }) {
  const { workspace } = useWorkspace();
  return <>{workspace === "work" ? work : personal}</>;
}
