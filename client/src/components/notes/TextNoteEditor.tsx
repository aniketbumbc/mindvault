"use client";

import { useState } from "react";
import { saveNote } from "@/lib/notes-store";
import { useWorkspace } from "@/lib/workspace-context";
import { NoteEditorHeader, type SaveStatus } from "./NoteEditorHeader";

export function TextNoteEditor() {
  const { workspace } = useWorkspace();
  const [noteId, setNoteId] = useState<string>();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [status, setStatus] = useState<SaveStatus>("idle");

  // Any edit after a save marks the note as unsaved again.
  function edit<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      setStatus("idle");
    };
  }

  async function save() {
    setStatus("saving");
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim().replace(/^#/, ""))
        .filter(Boolean);
      const note = await saveNote({ id: noteId, kind: "text", workspace, title: title.trim() || "Untitled", body, tags });
      setNoteId(note.id); // later saves update this note instead of creating a new one
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col lg:min-h-dvh">
      <NoteEditorHeader
        title={title}
        onTitleChange={edit(setTitle)}
        status={status}
        onSave={save}
        canSave={Boolean(title.trim() || body.trim())}
      />
      <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-4 px-4 py-6 md:px-8 md:py-10">
        <textarea
          value={body}
          onChange={(e) => edit(setBody)(e.target.value)}
          placeholder="Start writing…"
          aria-label="Note body"
          autoFocus
          className="min-h-[50vh] flex-1 resize-none bg-transparent font-serif text-[18px] leading-relaxed text-ink outline-none placeholder:text-ink-3 md:text-[19px]"
        />
        <label className="flex items-center gap-3 border-t border-line pt-4 text-sm text-ink-3">
          Tags
          <input
            value={tagsText}
            onChange={(e) => edit(setTagsText)(e.target.value)}
            placeholder="pricing-v2, onboarding"
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 md:text-sm"
          />
        </label>
      </div>
    </div>
  );
}
