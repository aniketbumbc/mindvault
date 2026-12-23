"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { saveNote } from "@/lib/notes-store";
import { useWorkspace } from "@/lib/workspace-context";
import { NoteEditorHeader, type SaveStatus } from "./NoteEditorHeader";

// Excalidraw touches `window` when imported and is ~1 MB: load it in the browser only.
const ExcalidrawCanvas = dynamic(() => import("./ExcalidrawCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center font-serif text-lg text-ink-3">Loading canvas…</div>
  ),
});

export function DrawingNoteEditor() {
  const { workspace } = useWorkspace();
  const [noteId, setNoteId] = useState<string>();
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<SaveStatus>("idle");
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
    try {
      const note = await saveNote({
        id: noteId,
        kind: "drawing",
        workspace,
        title: title.trim() || "Untitled drawing",
        scene: getScene(),
      });
      setNoteId(note.id);
      setStatus("saved");
    } catch {
      // e.g. localStorage full (large pasted images)
      setStatus("error");
    }
  }

  return (
    // Fill the viewport under the mobile top bar (3.5rem); full height on desktop.
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col lg:h-dvh">
      <NoteEditorHeader
        title={title}
        onTitleChange={(t) => {
          setTitle(t);
          setStatus("idle");
        }}
        status={status}
        onSave={save}
      />
      <div className="relative min-h-0 flex-1">
        <ExcalidrawCanvas onReady={onReady} onChange={onCanvasChange} />
      </div>
    </div>
  );
}
