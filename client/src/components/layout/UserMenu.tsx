"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon, InstallIcon, LogOutIcon, ShareIcon } from "@/components/icons";
import { MODAL_PRIMARY_BUTTON, Modal, ModalActions } from "@/components/ui/Modal";
import { useAuth } from "@/lib/auth-context";
import { promptInstall, useInstallMode } from "@/lib/install-prompt";
import { HoverLabel } from "./HoverLabel";

/**
 * Bottom of the sidebar: the signed-in user, with a menu to install the app (when the
 * browser can) and log out.
 * `compact` (desktop rail): just the avatar, name on hover, menu opens to the right.
 */
export function UserMenu({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [iosHelpOpen, setIosHelpOpen] = useState(false);
  const installMode = useInstallMode();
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

  function onInstall() {
    setOpen(false);
    if (installMode === "prompt") void promptInstall();
    else setIosHelpOpen(true);
  }

  async function onLogout() {
    setLoggingOut(true);
    await logout();
    router.replace("/login");
  }

  return (
    <div ref={rootRef} className="relative mt-auto">
      {open && (
        <div
          id={menuId}
          role="menu"
          className={`absolute z-40 rounded-[14px] border border-line bg-card p-1.5 shadow-raised ${
            compact ? "bottom-0 left-[calc(100%+12px)] w-60" : "right-0 bottom-full left-0 mb-2"
          }`}
        >
          {compact && <p className="truncate px-3 pt-1.5 text-sm font-semibold text-ink">{user.name}</p>}
          <p className="truncate px-3 pt-1.5 pb-2 text-[12px] text-ink-3" title={user.email}>
            {user.email}
          </p>
          {installMode !== "none" && (
            <button
              type="button"
              role="menuitem"
              onClick={onInstall}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-ink hover:bg-panel"
            >
              <InstallIcon size={17} className="text-ink-3" />
              Install app
            </button>
          )}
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
        aria-label={compact ? `${user.name}: account menu` : undefined}
        className={
          compact
            ? "group relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full hover:ring-4 hover:ring-accent/15"
            : "flex w-full cursor-pointer items-center gap-3 rounded-[16px] border border-line bg-panel px-3 py-2.5 text-left hover:bg-line/60"
        }
      >
        <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-accent text-base font-semibold text-white">
          {user.initial}
        </span>
        {compact ? (
          !open && <HoverLabel>{user.name}</HoverLabel>
        ) : (
          <>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[14px] font-semibold text-ink">{user.name}</span>
              <span className="truncate text-[11px] text-ink-3">{user.email}</span>
            </span>
            <ChevronDownIcon
              size={16}
              className={`ml-auto text-ink-3 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </>
        )}
      </button>

      {/* iPhone / iPad: Safari has no install dialog, so explain the two taps. */}
      <Modal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} title="Install Manova" Icon={InstallIcon}>
        <ol className="mt-3 flex flex-col gap-3 text-sm text-ink-2">
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-panel text-ink">
              <ShareIcon size={17} />
            </span>
            <span>
              Tap <strong className="font-semibold text-ink">Share</strong> in Safari&apos;s toolbar.
            </span>
          </li>
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-panel text-ink">
              <InstallIcon size={17} />
            </span>
            <span>
              Choose <strong className="font-semibold text-ink">Add to Home Screen</strong>, then tap Add.
            </span>
          </li>
        </ol>
        <ModalActions>
          <button type="button" onClick={() => setIosHelpOpen(false)} className={MODAL_PRIMARY_BUTTON}>
            Got it
          </button>
        </ModalActions>
      </Modal>
    </div>
  );
}
