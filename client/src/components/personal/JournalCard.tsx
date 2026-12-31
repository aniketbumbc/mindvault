"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, FileIcon, MoonIcon, PencilIcon, ShapesIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { dayHeading } from "@/lib/dates";
import { JOURNAL_PROMPT, latestJournalEntry } from "@/lib/journal";
import { DashboardCard } from "./DashboardCard";

const ENTRY_OPTIONS = [
  { href: "/notes/new/journal", title: "Write", description: "Answer the prompt in words", Icon: FileIcon },
  { href: "/notes/new/journal/drawing", title: "Draw", description: "Sketch today on a canvas", Icon: ShapesIcon },
];

/** Today's prompt, a button to write or draw today's entry, and when the last entry was. */
export function JournalCard() {
  // undefined: loading; null: no entries yet; string: "Today", "Yesterday", "Monday 21 December".
  const [lastEntry, setLastEntry] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    latestJournalEntry()
      .then((note) => {
        if (!cancelled) setLastEntry(note ? dayHeading(new Date(note.createdAt), new Date()) : null);
      })
      .catch((err) => {
        console.error("Could not load the last journal entry", err);
        if (!cancelled) setLastEntry(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardCard
      title="Journal"
      Icon={MoonIcon}
      footer={
        <>
          <EntryMenu />
          {lastEntry !== undefined && (
            <span className="text-[12px] text-ink-2">
              {lastEntry ? `Last entry: ${lastEntry}` : "No entries yet"}
            </span>
          )}
        </>
      }
    >
      <p className="text-[12px] text-ink-2">Today&apos;s prompt</p>
      <p className="mt-1.5 font-serif text-[20px] leading-snug text-ink italic md:text-2xl">{JOURNAL_PROMPT}</p>
    </DashboardCard>
  );
}

/** "Write today's entry" button with a small menu: Write or Draw. */
function EntryMenu() {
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
    <div ref={rootRef} className="relative">
      <Button variant="primary" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <PencilIcon size={15} />
        Write today&apos;s entry
        <ChevronDownIcon size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute top-[calc(100%+8px)] left-0 z-30 w-[248px] rounded-2xl border border-line-2 bg-card p-1.5 shadow-raised"
        >
          {ENTRY_OPTIONS.map(({ href, title, description, Icon }) => (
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
