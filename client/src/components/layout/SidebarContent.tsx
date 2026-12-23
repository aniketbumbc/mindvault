import Link from "next/link";
import { currentUser } from "@/lib/mock-data";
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
        className="flex items-center gap-3 self-start rounded-[10px] px-2 font-serif text-[22px] text-ink hover:opacity-80"
      >
        <LogoMark />
        Second Brain
      </Link>
      <WorkspaceSwitcher />
      <SidebarNav onNavigate={onNavigate} />
      <UserMenu user={currentUser} />
    </>
  );
}
