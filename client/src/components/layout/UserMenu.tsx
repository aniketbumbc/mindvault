import Link from "next/link";
import { ChevronDownIcon, SlidersIcon } from "@/components/icons";
import type { User } from "@/lib/types";

export function UserMenu({ user, onNavigate }: { user: User; onNavigate?: () => void }) {
  return (
    <div className="mt-auto flex flex-col gap-1.5 border-t border-line pt-3.5">
      <Link
        href="/settings"
        onClick={onNavigate}
        className="flex h-10 items-center gap-3.5 px-3.5 font-serif text-[17px] text-ink"
      >
        <SlidersIcon className="text-ink-2" />
        Settings
      </Link>
      <div className="flex items-center gap-3 px-3.5 py-2">
        <span className="inline-flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-accent/15 text-base font-semibold text-accent">
          {user.initial}
        </span>
        <span className="font-serif text-[17px] text-ink">{user.name}</span>
        <ChevronDownIcon size={16} className="ml-auto text-ink-3" />
      </div>
    </div>
  );
}
