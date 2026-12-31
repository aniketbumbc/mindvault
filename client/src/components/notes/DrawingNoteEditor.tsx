"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { goesHomeAfterSave } from "@/lib/note-save";
import { autoNoteTitle } from "@/lib/note-title";
import { NoteConflictError, saveNote } from "@/lib/notes-store";
import type { DrawingNote, Workspace } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { NoteEditorHeader, type SaveStatus } from "./NoteEditorHeader";

// Excalidraw touches `window` when imported and is ~1 MB: load it in the browser only.
const ExcalidrawCanvas = dynamic(() => import("./ExcalidrawCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center font-serif text-lg text-ink-3">Loading canvas…</div>
  ),
});

interface DrawingNoteEditorProps {
  /** Edit this saved drawing (opened from /notes/[id]); omit for a new one. */
  note?: DrawingNote;
  /** New drawings only: save into this workspace instead of the active one. */
  workspace?: Workspace;
  /** New drawings only: starting title and tags (e.g. a journal entry). */
  initialTitle?: string;
  initialTags?: string[];
}

/** New drawing, or edit `note` (opened from /notes/[id]). */
export function DrawingNoteEditor({
  note,
  workspace: workspaceProp,
  initialTitle,
  initialTags,
}: DrawingNoteEditorProps) {
  const { workspace: activeWorkspace } = useWorkspace();
  const router = useRouter();
  // An existing note stays in its own workspace, whichever one is active.
  const workspace = note?.workspace ?? workspaceProp ?? activeWorkspace;
  // Drawings have no tag box: keep the tags they were saved with (or start with).
  const tags = note?.tags ?? initialTags ?? [];
  const [noteId, setNoteId] = useState<string | undefined>(note?.id);
  const [title, setTitle] = useState(note?.title ?? initialTitle ?? "");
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
    // No name given: "Draw · 31.12.26, 14.10", kept in the title box for later saves.
    const finalTitle = title.trim() || autoNoteTitle("drawing");
    try {
      const note = await saveNote({
        id: noteId,
        kind: "drawing",
        workspace,
        title: finalTitle,
        scene: getScene(),
        tags,
      });
      setNoteId(note.id);
      setTitle(finalTitle);
      setStatus("saved");
      if (goesHomeAfterSave(note)) router.push("/"); // Work notes and journal entries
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
