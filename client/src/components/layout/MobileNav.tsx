"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon, XIcon } from "@/components/icons";
import { useAuth } from "@/lib/auth-context";
import { LogoMark } from "./LogoMark";
import { SidebarContent } from "./SidebarContent";

/**
 * Top bar + slide-in drawer, shown below lg.
 * Hidden on note editor pages: they are full-screen with their own back button.
 */
export function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (pathname.startsWith("/notes/")) return null;

  return (
    // The wrapper is what sticks: a sticky child can't stick inside a parent its own height.
    <div className="sticky top-0 z-30 lg:hidden">
      <header className="flex h-14 items-center gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="-ml-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] text-ink hover:bg-ink/5"
        >
          <MenuIcon size={22} />
        </button>
        <Link
          href="/"
          aria-label="Second Brain: go to Home"
          className="flex items-center gap-2 font-serif text-[19px] text-ink"
        >
          <LogoMark size="sm" />
          Second Brain
        </Link>
        <span className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
          {user?.initial}
        </span>
      </header>

      {/* Drawer */}
      <div className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`} inert={!open}>
        <div
          onClick={close}
          className={`absolute inset-0 bg-ink/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          className={`absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col gap-[22px] overflow-y-auto bg-panel px-4 pt-[22px] pb-5 shadow-raised transition-transform duration-200 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="absolute top-4 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-ink-2 hover:bg-ink/5"
          >
            <XIcon size={20} />
          </button>
          <SidebarContent onNavigate={close} />
        </aside>
      </div>
    </div>
  );
}
