import Link from "next/link";
import { QuickCaptureButton } from "@/components/home/QuickCaptureButton";
import { HoverLabel } from "./HoverLabel";
import { LogoMark } from "./LogoMark";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";

/**
 * Desktop sidebar (lg and up): a narrow floating rail of icons; names show on hover.
 * Logo, New note, nav (plus Collections in Personal), and the user at the bottom.
 * Below lg, MobileNav's drawer shows the full sidebar with names.
 */
export function Sidebar() {
  return (
    <aside className="sticky top-0 z-30 hidden h-screen w-[92px] flex-none p-3 lg:flex">
      <div className="flex flex-1 flex-col items-center gap-4 rounded-[24px] border border-line bg-card py-4 shadow-card">
        <Link
          href="/"
          aria-label="Second Brain: go to Home"
          className="group relative flex h-11 w-11 items-center justify-center rounded-[14px] hover:opacity-80"
        >
          <LogoMark />
          <HoverLabel>Second Brain</HoverLabel>
        </Link>
        <QuickCaptureButton variant="rail" />
        <span aria-hidden="true" className="h-px w-8 bg-line" />
        <SidebarNav compact />
        <div className="mt-auto">
          <UserMenu compact />
        </div>
      </div>
    </aside>
  );
}
