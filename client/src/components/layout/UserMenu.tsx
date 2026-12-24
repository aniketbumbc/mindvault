"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon, LogOutIcon } from "@/components/icons";
import { useAuth } from "@/lib/auth-context";

/** Bottom of the sidebar: the signed-in user, with a menu to log out. */
export function UserMenu() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // Close on Escape or a click outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  if (!user) return null; // AuthGuard only renders the app when signed in

  async function onLogout() {
    setLoggingOut(true);
    await logout();
    router.replace("/login");
  }

  return (
    <div ref={rootRef} className="relative mt-auto border-t border-line pt-3.5">
      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 bottom-full left-0 mb-2 rounded-[14px] border border-line bg-card p-1.5 shadow-raised"
        >
          <p className="truncate px-3 pt-1.5 pb-2 text-[13px] text-ink-3" title={user.email}>
            {user.email}
          </p>
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            disabled={loggingOut}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-ink hover:bg-panel disabled:cursor-default disabled:opacity-60"
          >
            <LogOutIcon size={17} className="text-ink-3" />
            {loggingOut ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}

      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center gap-3 rounded-[12px] px-3.5 py-2 text-left hover:bg-ink/5"
      >
        <span className="inline-flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-accent/15 text-base font-semibold text-accent">
          {user.initial}
        </span>
        <span className="min-w-0 truncate font-serif text-[17px] text-ink">{user.name}</span>
        <ChevronDownIcon
          size={16}
          className={`ml-auto text-ink-3 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
    </div>
  );
}
