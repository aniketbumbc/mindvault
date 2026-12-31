"use client";

import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Suspense, use } from "react";
import { browser } from "react-dom";
import { EditorToolbar } from "./EditorToolbar";

export interface RichTextValue {
  /** Tiptap document: the source of truth we save. */
  json: JSONContent;
  /** Same content without formatting: search, previews, "Ask my notes". */
  text: string;
}

interface RichTextEditorProps {
  initialContent?: JSONContent;
  onChange: (value: RichTextValue) => void;
  /** Grey text shown while the note is empty. */
  placeholder?: string;
}

const DEFAULT_PLACEHOLDER = "Start writing…";

/**
 * Formatted text editor: toolbar + writing area.
 * Markdown shortcuts work while typing: "- " list, "1. " numbered,
 * "[ ] " checklist, "# " heading, "> " quote, **bold**, *italic*.
 *
 * Browser-only: Tiptap's useEditor calls Math.random() on its first render,
 * which Next.js won't bake into a prerendered page. The placeholder below is
 * prerendered instead, and the real editor replaces it in the browser.
 */
export function RichTextEditor(props: RichTextEditorProps) {
  return (
    <Suspense fallback={<EditorPlaceholder placeholder={props.placeholder} />}>
      <BrowserRichTextEditor {...props} />
    </Suspense>
  );
}

/** Same shape as the editor (toolbar strip + empty writing area) so nothing jumps. */
function EditorPlaceholder({ placeholder = DEFAULT_PLACEHOLDER }: { placeholder?: string }) {
  return (
    <div className="flex flex-1 flex-col" aria-hidden="true">
      <div className="sticky top-14 z-10 h-12 flex-none border-b border-line bg-bg" />
      <div className="rich-text text-ink-3">{placeholder}</div>
    </div>
  );
}

function BrowserRichTextEditor({ initialContent, onChange, placeholder = DEFAULT_PLACEHOLDER }: RichTextEditorProps) {
  use(browser("The editor (Tiptap) creates a random id on its first render."));

  const editor = useEditor({
    // Next.js renders on the server first; let the editor mount in the browser.
    immediatelyRender: false,
    autofocus: "end",
    content: initialContent,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
    ],
    editorProps: {
      attributes: { class: "rich-text", "aria-label": "Note body" },
    },
    onUpdate: ({ editor }) => onChange({ json: editor.getJSON(), text: editor.getText() }),
  });

  return (
    <div className="flex flex-1 flex-col">
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} className="flex flex-1 flex-col" />
    </div>
  );
}
