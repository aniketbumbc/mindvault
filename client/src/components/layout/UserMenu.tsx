import { ChevronDownIcon } from "@/components/icons";
import type { User } from "@/lib/types";

/** Bottom of the sidebar: the signed-in user. */
export function UserMenu({ user }: { user: User }) {
  return (
    <div className="mt-auto border-t border-line pt-3.5">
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
