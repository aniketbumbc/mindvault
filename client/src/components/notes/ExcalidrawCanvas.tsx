"use client";

/**
 * The Excalidraw editor. Browser-only: load it through DrawingNoteEditor,
 * which imports this file with next/dynamic and ssr: false.
 */
import { Excalidraw, serializeAsJSON } from "@excalidraw/excalidraw";
import type { ExcalidrawInitialDataState } from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";
import { useState } from "react";

const BACKGROUND = "#fbf6f0";

interface ExcalidrawCanvasProps {
  /** A saved scene (JSON string from serializeAsJSON) to open; empty canvas when missing. */
  initialScene?: string;
  /** Receives a function that returns the current scene as a JSON string. */
  onReady: (getSceneJSON: () => string) => void;
  /** Called on every canvas change (used to mark the note unsaved). */
  onChange?: () => void;
}

function toInitialData(scene?: string): ExcalidrawInitialDataState {
  if (!scene) return { appState: { viewBackgroundColor: BACKGROUND } };
  try {
    const parsed = JSON.parse(scene) as ExcalidrawInitialDataState;
    // Excalidraw restores (validates) initialData itself.
    return {
      elements: parsed.elements ?? [],
      files: parsed.files,
      appState: { ...parsed.appState, viewBackgroundColor: BACKGROUND },
    };
  } catch {
    return { appState: { viewBackgroundColor: BACKGROUND } };
  }
}

export default function ExcalidrawCanvas({ initialScene, onReady, onChange }: ExcalidrawCanvasProps) {
  // Parsed once: initialData is only read when the canvas mounts.
  const [initialData] = useState(() => toInitialData(initialScene));

  return (
    <Excalidraw
      initialData={initialData}
      onChange={onChange}
      excalidrawAPI={(api) =>
        onReady(() =>
          // "local" keeps pasted images inside the JSON (stored in the note for now).
          // Step 7: use "database" and upload api.getFiles() to POST /files instead.
          serializeAsJSON(api.getSceneElements(), api.getAppState(), api.getFiles(), "local"),
        )
      }
    />
  );
}
