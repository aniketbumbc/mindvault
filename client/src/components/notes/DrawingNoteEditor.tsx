"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { autoNoteTitle } from "@/lib/note-title";
import { NoteConflictError, saveNote } from "@/lib/notes-store";
import type { DrawingNote } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { NoteEditorHeader, type SaveStatus } from "./NoteEditorHeader";

// Excalidraw touches `window` when imported and is ~1 MB: load it in the browser only.
const ExcalidrawCanvas = dynamic(() => import("./ExcalidrawCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center font-serif text-lg text-ink-3">Loading canvas…</div>
  ),
});

/** New drawing, or edit `note` (opened from /notes/[id]). */
export function DrawingNoteEditor({ note }: { note?: DrawingNote }) {
  const { workspace: activeWorkspace } = useWorkspace();
  // An existing note stays in its own workspace, whichever one is active.
  const workspace = note?.workspace ?? activeWorkspace;
  const [noteId, setNoteId] = useState<string | undefined>(note?.id);
  const [title, setTitle] = useState(note?.title ?? "");
  const [status, setStatus] = useState<SaveStatus>(note ? "saved" : "idle");
  const getSceneRef = useRef<(() => string) | null>(null);

  const onReady = useCallback((getScene: () => string) => {
    getSceneRef.current = getScene;
  }, []);

  // Excalidraw also fires onChange for selection/scroll; good enough to flag "unsaved".
  const onCanvasChange = useCallback(() => {
    setStatus((s) => (s === "saved" ? "idle" : s));
  }, []);

  async function save() {
    const getScene = getSceneRef.current;
    if (!getScene) return;
    setStatus("saving");
    // No name given: date + time + "Drawing", kept in the title box for later saves.
    const finalTitle = title.trim() || autoNoteTitle("Drawing");
    try {
      const note = await saveNote({
        id: noteId,
        kind: "drawing",
        workspace,
        title: finalTitle,
        scene: getScene(),
      });
      setNoteId(note.id);
      setTitle(finalTitle);
      setStatus("saved");
    } catch (err) {
      setStatus(err instanceof NoteConflictError ? "conflict" : "error");
    }
  }

  return (
    // Full screen height (the app's mobile top bar is hidden on note pages).
    <div className="flex h-dvh flex-col">
      <NoteEditorHeader
        title={title}
        onTitleChange={(t) => {
          setTitle(t);
          setStatus("idle");
        }}
        status={status}
        onSave={save}
        noteId={noteId}
        bookmarked={note?.bookmarked}
      />
      <div className="relative min-h-0 flex-1">
        <ExcalidrawCanvas initialScene={note?.scene} onReady={onReady} onChange={onCanvasChange} />
      </div>
    </div>
  );
}
