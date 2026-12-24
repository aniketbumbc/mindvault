import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { WorkspaceShell } from "@/lib/workspace-context";

/** The app shell (sidebar, mobile nav, workspace accent) for every signed-in page. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <WorkspaceShell>
      <MobileNav />
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </WorkspaceShell>
  );
}
