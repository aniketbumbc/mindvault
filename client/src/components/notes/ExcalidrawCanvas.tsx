"use client";

/**
 * The Excalidraw editor. Browser-only: load it through DrawingNoteEditor,
 * which imports this file with next/dynamic and ssr: false.
 */
import { Excalidraw, serializeAsJSON } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";

interface ExcalidrawCanvasProps {
  /** Receives a function that returns the current scene as a JSON string. */
  onReady: (getSceneJSON: () => string) => void;
  /** Called on every canvas change (used to mark the note unsaved). */
  onChange?: () => void;
}

export default function ExcalidrawCanvas({ onReady, onChange }: ExcalidrawCanvasProps) {
  return (
    <Excalidraw
      initialData={{ appState: { viewBackgroundColor: "#fbf6f0" } }}
      onChange={onChange}
      excalidrawAPI={(api) =>
        onReady(() =>
          // "local" keeps pasted images inside the JSON, fine for localStorage.
          // With the backend: use "database" and upload api.getFiles() separately.
          serializeAsJSON(api.getSceneElements(), api.getAppState(), api.getFiles(), "local"),
        )
      }
    />
  );
}
