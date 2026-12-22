import Link from "next/link";
import { PlusIcon } from "@/components/icons";

/** Icon-only square on small screens, full label from sm up. */
export function QuickCaptureButton() {
  return (
    <Link
      href="/notes/new"
      aria-label="Quick capture"
      className="inline-flex h-12 w-12 flex-none items-center justify-center gap-2.5 rounded-[14px] border border-accent-strong bg-accent-strong text-[15px] font-medium text-white hover:bg-accent sm:w-auto sm:px-6"
    >
      <PlusIcon size={18} />
      <span className="hidden sm:inline">Quick capture</span>
    </Link>
  );
}
