"use client";

import { useEffect, useState, type ReactNode } from "react";
import { FileIcon, ShapesIcon, TrashIcon, UndoIcon } from "@/components/icons";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { notePreview } from "@/components/notes/NoteListItem";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { BIN_RETENTION_DAYS, deleteNoteForever, listBin, restoreNote } from "@/lib/notes-store";
import type { Note } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";

const WORKSPACE_LABEL = { work: "Work", personal: "Personal" } as const;
const DAY_MS = 24 * 60 * 60 * 1000;

/** What the confirm popup is for: one note, or every note in this space's bin. */
type Confirm = { kind: "one"; note: Note } | { kind: "all" } | null;

/** Deleted notes of the active workspace. Restore, delete forever, or empty the bin. */
export function BinList() {
  const { workspace } = useWorkspace();
  const [notes, setNotes] = useState<Note[] | null>(null);
  // Set when the list loads, so "days left" isn't computed during prerender.
  const [now, setNow] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);

  useEffect(() => {
    let cancelled = false;
    listBin().then(
      (list) => {
        if (cancelled) return;
        setNotes(list.filter((n) => n.workspace === workspace));
        setNow(Date.now());
        setError(null);
      },
      () => !cancelled && setError("Couldn't load the bin. Check your connection and try again."),
    );
    return () => {
      cancelled = true;
    };
  }, [workspace]);

  function drop(ids: string[]) {
    setNotes((list) => list?.filter((n) => !ids.includes(n.id)) ?? null);
  }

  async function restore(note: Note) {
    setBusy(true);
    setError(null);
    try {
      await restoreNote(note.id);
      drop([note.id]);
    } catch {
      setError("Couldn't restore the note. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!confirm || !notes) return;
    const targets = confirm.kind === "one" ? [confirm.note] : notes;
    setConfirm(null);
    setBusy(true);
    setError(null);
    // One by one, so "Empty bin" only clears this space (the other space keeps its bin).
    const results = await Promise.allSettled(targets.map((n) => deleteNoteForever(n.id)));
    drop(targets.filter((_, i) => results[i].status === "fulfilled").map((n) => n.id));
    if (results.some((r) => r.status === "rejected")) setError("Some notes couldn't be deleted. Try again.");
    setBusy(false);
  }

  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={[WORKSPACE_LABEL[workspace], "Bin"]} />
      <div className="mx-auto mt-6 max-w-[800px] md:mt-10">
        <header className="mb-2 flex items-end justify-between gap-4">
          <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink md:text-[40px]">Bin</h1>
          {notes && notes.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirm({ kind: "all" })}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-red-200 bg-card px-4 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <TrashIcon size={15} />
              Empty bin
            </button>
          )}
        </header>
        <p className="mb-6 text-sm text-ink-3 md:mb-7">
          Notes in the bin are deleted forever after {BIN_RETENTION_DAYS} days.
        </p>

        {error && (
          <p role="alert" className="mb-4 rounded-[12px] bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {!notes ? (
          error ? null : <BinSkeleton />
        ) : notes.length === 0 ? (
          <Message>
            <TrashIcon size={22} className="mx-auto mb-2 text-ink-3" />
            The bin is empty.
          </Message>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {notes.map((note) => (
              <BinRow
                key={note.id}
                note={note}
                daysLeft={daysLeft(note, now)}
                busy={busy}
                onRestore={() => restore(note)}
                onDelete={() => setConfirm({ kind: "one", note })}
              />
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.kind === "all" ? "Empty the bin?" : "Delete this note forever?"}
        confirmLabel={confirm?.kind === "all" ? "Empty bin" : "Delete forever"}
        onConfirm={confirmDelete}
        onCancel={() => setConfirm(null)}
      >
        {confirm?.kind === "all"
          ? `All ${notes?.length ?? 0} notes in the ${WORKSPACE_LABEL[workspace]} bin will be deleted. This can't be undone.`
          : "This note will be deleted. This can't be undone."}
      </ConfirmDialog>
    </div>
  );
}

/** Whole days until the cleanup job deletes the note (0 = goes today). */
function daysLeft(note: Note, now: number): number {
  if (!note.deletedAt || !now) return BIN_RETENTION_DAYS;
  const gone = new Date(note.deletedAt).getTime() + BIN_RETENTION_DAYS * DAY_MS;
  return Math.max(0, Math.ceil((gone - now) / DAY_MS));
}

function BinRow({
  note,
  daysLeft,
  busy,
  onRestore,
  onDelete,
}: {
  note: Note;
  daysLeft: number;
  busy: boolean;
  onRestore: () => void;
  onDelete: () => void;
}) {
  const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
  const preview = notePreview(note, 90);
  return (
    <li className="flex items-center gap-3 rounded-[18px] border border-surface-line bg-surface p-3 shadow-card md:p-4">
      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
        <Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{note.title || "Untitled"}</p>
        {preview && <p className="truncate text-[13px] text-ink-3">{preview}</p>}
        <p className={`mt-0.5 text-xs ${daysLeft <= 3 ? "text-red-600" : "text-ink-3"}`}>
          {daysLeft === 0 ? "Deleted today" : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`}
        </p>
      </div>
      <div className="flex flex-none items-center gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={onRestore}
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line-2 bg-card px-3 text-[13px] font-medium text-ink hover:bg-panel disabled:opacity-50"
        >
          <UndoIcon size={15} />
          <span className="hidden sm:inline">Restore</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onDelete}
          aria-label="Delete forever"
          title="Delete forever"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-ink-3 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <TrashIcon size={16} />
        </button>
      </div>
    </li>
  );
}

function BinSkeleton() {
  return (
    <ul className="flex flex-col gap-2.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-[76px] animate-pulse rounded-[18px] bg-surface/70" />
      ))}
    </ul>
  );
}

function Message({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[24px] border border-dashed border-line-2 bg-card/60 px-5 py-8 text-center text-sm text-ink-3">
      {children}
    </div>
  );
}
