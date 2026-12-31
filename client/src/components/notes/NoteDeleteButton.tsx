"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TrashIcon } from "@/components/icons";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { BIN_RETENTION_DAYS, deleteNote } from "@/lib/notes-store";

/**
 * Bin button in the note editor: moves the saved note to the bin (soft delete),
 * then goes back to Home. Hidden for a new note that hasn't been saved yet.
 */
export function NoteDeleteButton({ noteId }: { noteId?: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!noteId) return null;

  async function onConfirm() {
    if (!noteId || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteNote(noteId);
      router.push("/");
    } catch (err) {
      console.error("Could not move the note to the bin", err);
      setError("Couldn't move it to the bin. Check your connection and try again.");
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label="Move to bin"
        title="Move to bin"
        className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] text-ink-3 hover:bg-star/10 hover:text-star"
      >
        <TrashIcon size={18} />
      </button>
      <ConfirmDialog
        open={confirming}
        title="Move this note to the bin?"
        confirmLabel={deleting ? "Moving…" : "Move to bin"}
        onConfirm={onConfirm}
        onCancel={() => {
          setConfirming(false);
          setError(null);
        }}
      >
        You can restore it from the Bin for {BIN_RETENTION_DAYS} days. After that it&apos;s deleted for good.
        {error && <p className="mt-2 font-medium text-star">{error}</p>}
      </ConfirmDialog>
    </>
  );
}
