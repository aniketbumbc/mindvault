"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, FileIcon, MoonIcon, PencilIcon, ShapesIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { dayHeading } from "@/lib/dates";
import { JOURNAL_PROMPT, listJournalEntries } from "@/lib/journal";
import { notePreview } from "@/components/notes/NoteListItem";
import { SectionLoader } from "@/components/layout/AppLoader";
import type { Note } from "@/lib/types";
import { DashboardCard } from "./DashboardCard";

/** Entries shown in the card (about 4 fit; the rest scroll). */
const SHOWN = 5;

const ENTRY_OPTIONS = [
  { href: "/notes/new/journal", title: "Write", description: "Answer the prompt in words", Icon: FileIcon },
  { href: "/notes/new/journal/drawing", title: "Draw", description: "Sketch today on a canvas", Icon: ShapesIcon },
];

/** Today's prompt, a Write/Draw button, and the latest journal entries. */
export function JournalCard() {
  // null until loaded; then the newest entries (maybe none).
  const [entries, setEntries] = useState<Note[] | null>(null);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;
    listJournalEntries(SHOWN)
      .then((notes) => {
        if (cancelled) return;
        setToday(new Date());
        setEntries(notes);
      })
      .catch((err) => {
        console.error("Could not load journal entries", err);
        if (!cancelled) setEntries([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardCard title="Journal" Icon={MoonIcon} footer={<EntryMenu />}>
      <p className="text-[12px] text-ink-2">Today&apos;s prompt</p>
      <p className="mt-1.5 font-serif text-[20px] leading-snug text-ink italic md:text-2xl">{JOURNAL_PROMPT}</p>

      <h3 className="mt-5 mb-2 text-[12px] text-ink-2">Recent entries</h3>
      {entries === null ? (
        <SectionLoader label="Loading journal" />
      ) : entries.length === 0 ? (
        <p className="text-sm text-ink-3">No entries yet. Write or draw your first one.</p>
      ) : (
        <ul className="-mx-2 max-h-[176px] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {entries.map((note) => (
            <li key={note.id}>
              <JournalEntryRow note={note} today={today} />
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}

/** One entry: written/drawn icon, its day (or its own title if renamed), and a preview. */
function JournalEntryRow({ note, today }: { note: Note; today: Date | null }) {
  const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
  const day = today ? dayHeading(new Date(note.createdAt), today) : "";
  const renamed = !note.title.startsWith("Journal · ");
  const preview = notePreview(note, 60);

  return (
    <Link href={`/notes/${note.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-ink/5">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-ink">{renamed ? note.title : day}</span>
        <span className="block truncate text-xs text-ink-3">
          {renamed && day ? `${day} · ${preview}` : preview}
        </span>
      </span>
    </Link>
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
