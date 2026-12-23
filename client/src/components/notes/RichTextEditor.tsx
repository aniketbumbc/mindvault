"use client";

import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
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
}

/**
 * Formatted text editor: toolbar + writing area.
 * Markdown shortcuts work while typing: "- " list, "1. " numbered,
 * "[ ] " checklist, "# " heading, "> " quote, **bold**, *italic*.
 */
export function RichTextEditor({ initialContent, onChange }: RichTextEditorProps) {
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
      Placeholder.configure({ placeholder: "Start writing…" }),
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
