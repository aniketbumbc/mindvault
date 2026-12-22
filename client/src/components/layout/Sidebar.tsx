import { SidebarContent } from "./SidebarContent";

/** Desktop sidebar (lg and up). Below lg, MobileNav takes over. */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[244px] flex-none flex-col gap-[22px] border-r border-line bg-panel px-4 pt-[22px] pb-5 lg:flex">
      <SidebarContent />
    </aside>
  );
}
