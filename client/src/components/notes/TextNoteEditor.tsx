"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { goesHomeAfterSave } from "@/lib/note-save";
import { autoNoteTitle } from "@/lib/note-title";
import { NoteConflictError, saveNote } from "@/lib/notes-store";
import type { TextNote, Workspace } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { NoteEditorHeader, type SaveStatus } from "./NoteEditorHeader";
import { RichTextEditor, type RichTextValue } from "./RichTextEditor";

const EMPTY: RichTextValue = { json: { type: "doc", content: [] }, text: "" };

interface TextNoteEditorProps {
  /** Edit this saved note (opened from /notes/[id]); omit for a new note. */
  note?: TextNote;
  /** New notes only: save into this workspace instead of the active one. */
  workspace?: Workspace;
  /** New notes only: starting title and tags. */
  initialTitle?: string;
  initialTags?: string[];
  /** Grey text in the empty writing area. */
  placeholder?: string;
}

/** New text note, or edit `note` (opened from /notes/[id]). */
export function TextNoteEditor({
  note,
  workspace: workspaceProp,
  initialTitle,
  initialTags,
  placeholder,
}: TextNoteEditorProps) {
  const { workspace: activeWorkspace } = useWorkspace();
  const router = useRouter();
  // An existing note stays in its own workspace, whichever one is active.
  const workspace = note?.workspace ?? workspaceProp ?? activeWorkspace;
  const [noteId, setNoteId] = useState<string | undefined>(note?.id);
  const [title, setTitle] = useState(note?.title ?? initialTitle ?? "");
  const [content, setContent] = useState<RichTextValue>(
    note ? { json: note.content, text: note.plainText ?? "" } : EMPTY,
  );
  const [tagsText, setTagsText] = useState((note?.tags ?? initialTags ?? []).join(", "));
  const [status, setStatus] = useState<SaveStatus>(note ? "saved" : "idle");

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
      // No name given: "Note · 31.12.26, 14.10" (see autoNoteTitle). Shown in the title box after saving,
      // so later saves keep the same name.
      const finalTitle = title.trim() || autoNoteTitle("text");
      const note = await saveNote({
        id: noteId,
        kind: "text",
        workspace,
        title: finalTitle,
        content: content.json,
        plainText: content.text,
        tags,
      });
      setNoteId(note.id); // later saves update this note instead of creating a new one
      setTitle(finalTitle);
      setStatus("saved");
      if (goesHomeAfterSave(note)) router.push("/"); // Work notes and journal entries
    } catch (err) {
      setStatus(err instanceof NoteConflictError ? "conflict" : "error");
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <NoteEditorHeader
        title={title}
        onTitleChange={edit(setTitle)}
        status={status}
        onSave={save}
        // A pre-filled title alone (journal) isn't enough to save: write something first.
        canSave={Boolean(content.text.trim() || (title.trim() && title !== initialTitle))}
        noteId={noteId}
        bookmarked={note?.bookmarked}
      />
      <RichTextEditorLayout>
        <RichTextEditor initialContent={note?.content} onChange={edit(setContent)} placeholder={placeholder} />
      </RichTextEditorLayout>
      <div className="mx-auto w-full max-w-[760px] px-4 pb-6 md:px-8">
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

/** Toolbar spans the full width; the writing area is a centred column. */
function RichTextEditorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col [&_.rich-text]:mx-auto [&_.rich-text]:w-full [&_.rich-text]:max-w-[760px] [&_.rich-text]:px-4 [&_.rich-text]:py-6 md:[&_.rich-text]:px-8 md:[&_.rich-text]:py-10">
      {children}
    </div>
  );
}
