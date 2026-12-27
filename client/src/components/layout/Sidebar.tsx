import { SidebarContent } from "./SidebarContent";

/** Desktop sidebar (lg and up): a floating card. Below lg, MobileNav takes over. */
export function Sidebar() {
  return (
    <aside className="sticky top-0 z-30 hidden h-screen w-[268px] flex-none p-3 lg:flex">
      <div className="flex flex-1 flex-col gap-[22px] rounded-[24px] border border-line bg-card px-3.5 pt-[22px] pb-3.5 shadow-card">
        <SidebarContent showSwitcher={false} showCapture />
      </div>
    </aside>
  );
}
