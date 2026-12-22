import { BrainIcon } from "@/components/icons";
import { currentUser } from "@/lib/mock-data";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

/** Shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex items-center gap-3 px-2 font-serif text-[22px] text-ink">
        <BrainIcon size={30} />
        Second Brain
      </div>
      <WorkspaceSwitcher />
      <SidebarNav onNavigate={onNavigate} />
      <UserMenu user={currentUser} onNavigate={onNavigate} />
    </>
  );
}
