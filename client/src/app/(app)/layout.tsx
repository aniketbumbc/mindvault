import { AuthGuard } from "@/components/auth/AuthGuard";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { WorkspaceShell } from "@/lib/workspace-context";

/**
 * The app shell (sidebar, mobile nav, workspace accent) for every signed-in page.
 * AuthGuard sends logged-out visitors to /login.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <WorkspaceShell>
        <MobileNav />
        <Sidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </WorkspaceShell>
    </AuthGuard>
  );
}
