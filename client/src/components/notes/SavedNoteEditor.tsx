"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { JOURNAL_TAG } from "@/lib/journal";
import { getNote } from "@/lib/notes-store";
import type { Note } from "@/lib/types";
import { DrawingNoteEditor } from "./DrawingNoteEditor";
import { TextNoteEditor } from "./TextNoteEditor";

type State =
  | { kind: "loading" }
  | { kind: "ready"; note: Note }
  | { kind: "missing" }
  | { kind: "error"; message: string };

/** Loads a saved note by id and opens it in the matching editor. */
export function SavedNoteEditor({ id }: { id: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const router = useRouter();

  // Journal entries go back to Personal Home after saving (the Journal card lists them).
  // Uses the saved note, so removing the "journal" tag keeps you in the editor.
  const onSaved = (saved: Note) => {
    if (saved.workspace === "personal" && saved.tags.includes(JOURNAL_TAG)) router.push("/");
  };

  useEffect(() => {
    let active = true;
    getNote(id).then(
      (note) => active && setState(note ? { kind: "ready", note } : { kind: "missing" }),
      (err: unknown) =>
        active &&
        setState({
          kind: "error",
          message: err instanceof ApiError ? err.message : "Something went wrong.",
        }),
    );
    return () => {
      active = false;
    };
  }, [id]);

  if (state.kind === "loading") return <NoteMessage title="Opening note…" />;
  if (state.kind === "missing") {
    return <NoteMessage title="Note not found" text="It may have been deleted, or the link is wrong." />;
  }
  if (state.kind === "error") return <NoteMessage title="Couldn't open this note" text={state.message} />;

  // key: a different note gets a fresh editor (its state starts from that note).
  return state.note.kind === "drawing" ? (
    <DrawingNoteEditor key={state.note.id} note={state.note} onSaved={onSaved} />
  ) : (
    <TextNoteEditor key={state.note.id} note={state.note} onSaved={onSaved} />
  );
}

/** Centered message used while loading and when the note can't be shown. */
export function NoteMessage({ title, text }: { title: string; text?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="font-serif text-2xl text-ink">{title}</p>
      {text && <p className="max-w-sm text-sm text-ink-3">{text}</p>}
      {text && (
        <Link href="/" className="mt-2 text-sm font-medium text-accent hover:underline">
          Back to Home
        </Link>
      )}
    </div>
  );
}
