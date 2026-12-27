import { QuickCaptureButton } from "@/components/home/QuickCaptureButton";
import { SearchBar } from "@/components/home/SearchBar";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

/** Desktop top bar on every app page (scrolls with the page, so sticky page headers keep top-0): workspace tabs left, search and capture right. Below lg, MobileNav. */
export function TopBar() {
  return (
    <div className="relative z-20 hidden items-center gap-4 px-10 pt-5 pb-1 lg:flex">
      <WorkspaceSwitcher variant="toggle" />
      <div className="ml-auto flex items-center gap-3">
        <SearchBar />
        <QuickCaptureButton />
      </div>
    </div>
  );
}
