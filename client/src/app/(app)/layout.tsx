import { AuthGuard } from "@/components/auth/AuthGuard";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { WorkspaceShell } from "@/lib/workspace-context";

/**
 * The app shell (sidebar, top bar, mobile nav, workspace accent) for every signed-in page.
 * AuthGuard sends logged-out visitors to /welcome or /login.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <WorkspaceShell>
        <MobileNav />
        <Sidebar />
        <main className="min-w-0 flex-1">
          <TopBar />
          {children}
        </main>
      </WorkspaceShell>
    </AuthGuard>
  );
}
