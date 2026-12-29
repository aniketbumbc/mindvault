import Link from "next/link";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";
import { LogoMark } from "./LogoMark";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

/** The mobile drawer's contents: logo, workspace switcher, nav with names, user. (Desktop uses the rail in Sidebar.) */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link
        href="/"
        onClick={onNavigate}
        aria-label="Manova: go to Home"
        className="flex items-center gap-3 self-start rounded-[10px] px-2 text-ink hover:opacity-80"
      >
        <LogoMark />
        <span className="flex flex-col">
          <span className="text-[18px] leading-tight font-bold tracking-[-0.02em]">{BRAND_NAME}</span>
          <span className="text-[11px] font-medium text-ink-3">{BRAND_TAGLINE}</span>
        </span>
      </Link>
      <WorkspaceSwitcher />
      <SidebarNav onNavigate={onNavigate} />
      <UserMenu />
    </>
  );
}
