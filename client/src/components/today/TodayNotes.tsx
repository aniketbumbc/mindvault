"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FileIcon, ShapesIcon } from "@/components/icons";
import { NoteListItem } from "@/components/notes/NoteListItem";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { listNotesOn } from "@/lib/notes-store";
import type { Note } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";

const WORKSPACE_LABEL = { work: "Work", personal: "Personal" } as const;

/** Notes created today in the active workspace. */
export function TodayNotes() {
  const { workspace } = useWorkspace();
  // Loaded in the browser only: notes live in localStorage for now,
  // and "today" should be the user's local date, not the server's.
  const [data, setData] = useState<{ day: Date; notes: Note[] } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const day = new Date();
    listNotesOn(workspace, day).then((notes) => {
      if (!cancelled) setData({ day, notes });
    });
    return () => {
      cancelled = true;
    };
  }, [workspace]);

  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={[WORKSPACE_LABEL[workspace], "Today"]} />
      <div className="mx-auto mt-6 max-w-[760px] md:mt-10">
        <header className="mb-6 flex items-end justify-between gap-4 md:mb-7">
          <div>
            <p className="h-4 text-[13px] text-ink-3">
              {data?.day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <h1 className="mt-1.5 text-[36px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink md:text-[46px]">
              Today
            </h1>
          </div>
          {data && data.notes.length > 0 && (
            <p className="pb-1.5 text-sm text-ink-3">
              {data.notes.length} {data.notes.length === 1 ? "note" : "notes"}
            </p>
          )}
        </header>

        <section className="rounded-[18px] border border-line bg-card px-4 shadow-card md:px-5">
          {!data ? <LoadingRows /> : data.notes.length === 0 ? <EmptyToday /> : (
            <ul>
              {data.notes.map((note) => (
                <li key={note.id}>
                  <NoteListItem note={note} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function LoadingRows() {
  return (
    <div aria-label="Loading notes" className="animate-pulse">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-4 border-b border-line py-4 last:border-b-0">
          <div className="h-9 w-9 rounded-[10px] bg-line" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-4 w-1/2 rounded bg-line" />
            <div className="h-3 w-4/5 rounded bg-line" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyToday() {
  const linkClass =
    "inline-flex h-10 items-center gap-2 rounded-[10px] border px-4 text-sm font-medium whitespace-nowrap";
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <p className="font-serif text-xl text-ink">Nothing captured today yet.</p>
      <p className="mt-1.5 text-sm text-ink-3">Notes you create today show up here.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/notes/new" className={`${linkClass} border-accent-strong bg-accent-strong text-white hover:bg-accent`}>
          <FileIcon size={16} />
          Text note
        </Link>
        <Link href="/notes/new/drawing" className={`${linkClass} border-line-2 bg-card text-ink hover:bg-panel`}>
          <ShapesIcon size={16} />
          Drawing
        </Link>
      </div>
    </div>
  );
}
