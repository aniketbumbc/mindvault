import Link from "next/link";
import { LogoMark } from "./LogoMark";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

/**
 * Shared by the desktop sidebar and the mobile drawer.
 * The desktop sidebar hides the workspace switcher: it lives in the TopBar there.
 */
export function SidebarContent({
  onNavigate,
  showSwitcher = true,
}: {
  onNavigate?: () => void;
  showSwitcher?: boolean;
}) {
  return (
    <>
      <Link
        href="/"
        onClick={onNavigate}
        aria-label="Second Brain: go to Home"
        className="flex items-center gap-3 self-start rounded-[10px] px-2 text-[18px] font-bold tracking-[-0.02em] text-ink hover:opacity-80"
      >
        <LogoMark />
        Second Brain
      </Link>
      {showSwitcher && <WorkspaceSwitcher />}
      <SidebarNav onNavigate={onNavigate} />
      <UserMenu />
    </>
  );
}
