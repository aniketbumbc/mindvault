"use client";

import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import { ShapesIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { saveNote } from "@/lib/notes-store";
import type { Note } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";

const TITLE_LENGTH = 60;

/** First non-empty line, shortened: the note's title. */
function titleFrom(text: string): string {
  const line = text.split("\n").find((l) => l.trim())?.trim() ?? "Untitled";
  return line.length > TITLE_LENGTH ? `${line.slice(0, TITLE_LENGTH)}…` : line;
}

/** "#pricing-v2" in the text becomes the tag "pricing-v2". */
function tagsFrom(text: string): string[] {
  return [...new Set([...text.matchAll(/(?:^|\s)#([a-z0-9][\w-]*)/gi)].map((m) => m[1].toLowerCase()))];
}

/**
 * "What's on your mind?" box on Home. Saves a text note without opening the editor.
 * "[ ] " starts a to-do, "#word" adds a tag, the first line becomes the title.
 */
export function InlineCapture({ onSaved }: { onSaved: (note: Note) => void }) {
  const { workspace } = useWorkspace();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  // The keyboard handler is created once with the editor; refs keep it current.
  const saveRef = useRef<() => void>(() => {});

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: "What's on your mind? Type [ ] for a to-do, #tag to tag it." }),
    ],
    editorProps: {
      attributes: { class: "rich-text rich-text-compact", "aria-label": "Quick note" },
      handleKeyDown: (_view, event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          saveRef.current();
          return true;
        }
        return false;
      },
    },
    onUpdate: () => setStatus((s) => (s === "saved" ? "idle" : s)),
  });

  const isEmpty = useEditorState({ editor, selector: ({ editor: e }) => (e ? e.isEmpty : true) });

  async function save() {
    if (!editor || editor.isEmpty || status === "saving") return;
    const text = editor.getText({ blockSeparator: "\n" });
    setStatus("saving");
    try {
      const note = await saveNote({
        kind: "text",
        workspace,
        title: titleFrom(text),
        content: editor.getJSON(),
        plainText: text,
        tags: tagsFrom(text),
      });
      editor.commands.clearContent();
      setStatus("saved");
      onSaved(note);
    } catch {
      setStatus("error");
    }
  }
  useEffect(() => {
    saveRef.current = save;
  });

  return (
    <section className="rounded-[18px] border border-line-2 bg-card shadow-raised focus-within:border-accent/45">
      <div className="px-4 pt-3.5 md:px-5 md:pt-4">
        <EditorContent editor={editor} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5 md:px-5">
        <p className="text-xs text-ink-3" aria-live="polite">
          {status === "saved" ? (
            <span className="text-accent">Saved. It&apos;s in Today below.</span>
          ) : status === "error" ? (
            <span className="text-personal">Couldn&apos;t save. Try again.</span>
          ) : (
            <span className="hidden sm:inline">⌘/Ctrl + Enter to save</span>
          )}
        </p>
        <div className="flex items-center gap-2">
          <ButtonLink href="/notes/new/drawing" className="h-9 px-3">
            <ShapesIcon size={15} />
            Drawing
          </ButtonLink>
          <Button
            variant="primary"
            onClick={save}
            disabled={isEmpty || status === "saving"}
            className="h-9 disabled:opacity-50"
          >
            {status === "saving" ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </section>
  );
}
