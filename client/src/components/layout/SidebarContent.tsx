import Link from "next/link";
import { LogoMark } from "./LogoMark";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

/** Shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link
        href="/"
        onClick={onNavigate}
        aria-label="Second Brain: go to Home"
        className="flex items-center gap-3 self-start rounded-[10px] px-2 text-[20px] font-bold tracking-[-0.02em] text-ink hover:opacity-80"
      >
        <LogoMark />
        Second Brain
      </Link>
      <WorkspaceSwitcher />
      <SidebarNav onNavigate={onNavigate} />
      <UserMenu />
    </>
  );
}
