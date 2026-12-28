"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { FileIcon, PlusIcon, ShapesIcon } from "@/components/icons";
import { HoverLabel } from "@/components/layout/HoverLabel";

const OPTIONS: {
  href: string;
  title: string;
  description: string;
  Icon: ComponentType<{ size?: number }>;
}[] = [
  { href: "/notes/new", title: "Text note", description: "Write it down, add tags", Icon: FileIcon },
  { href: "/notes/new/drawing", title: "Drawing", description: "Sketch on an Excalidraw canvas", Icon: ShapesIcon },
];

/**
 * "New note" opens a small menu to pick the note type.
 * `header`: icon-only square on small screens, full label from sm up; menu drops down.
 * `rail` (desktop sidebar): icon-only square with the name on hover; menu opens to its right.
 */
export function QuickCaptureButton({ variant = "header" }: { variant?: "header" | "rail" }) {
  const rail = variant === "rail";
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative flex-none">
      <button
        type="button"
        aria-label="New note"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`group relative inline-flex cursor-pointer items-center justify-center gap-2.5 border border-accent-strong bg-accent-strong font-semibold text-white shadow-card hover:bg-accent ${
          rail ? "h-11 w-11 rounded-[14px]" : "h-12 w-12 rounded-full text-[14px] sm:w-auto sm:px-6"
        }`}
      >
        <PlusIcon size={rail ? 20 : 18} />
        {rail ? (
          !open && <HoverLabel>New note</HoverLabel>
        ) : (
          <span className="hidden sm:inline">New note</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute z-30 w-[272px] rounded-2xl border border-line-2 bg-card p-1.5 shadow-raised ${
            rail ? "top-0 left-[calc(100%+12px)]" : "top-[calc(100%+8px)] right-0"
          }`}
        >
          {OPTIONS.map(({ href, title, description, Icon }) => (
            <Link
              key={href}
              href={href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-panel"
            >
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
                <Icon size={19} />
              </span>
              <span>
                <span className="block text-sm font-medium text-ink">{title}</span>
                <span className="block text-xs text-ink-3">{description}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
