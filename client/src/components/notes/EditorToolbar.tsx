"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import type { ReactNode } from "react";
import {
  BulletListIcon,
  ChecklistIcon,
  CodeBlockIcon,
  CodeIcon,
  DividerIcon,
  LinkIcon,
  OrderedListIcon,
  QuoteIcon,
  RedoIcon,
  UndoIcon,
} from "@/components/icons";

/**
 * Formatting toolbar for RichTextEditor. Buttons highlight when the cursor
 * is inside that format. Swipes sideways on small screens.
 */
export function EditorToolbar({ editor }: { editor: Editor | null }) {
  // Re-render only when one of these flags changes.
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e && {
        h1: e.isActive("heading", { level: 1 }),
        h2: e.isActive("heading", { level: 2 }),
        h3: e.isActive("heading", { level: 3 }),
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        code: e.isActive("code"),
        bulletList: e.isActive("bulletList"),
        orderedList: e.isActive("orderedList"),
        taskList: e.isActive("taskList"),
        blockquote: e.isActive("blockquote"),
        codeBlock: e.isActive("codeBlock"),
        link: e.isActive("link"),
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
      },
  });

  if (!editor || !state) {
    return <div className="h-12 border-b border-line" />; // placeholder while the editor mounts
  }

  const run = () => editor.chain().focus();

  function toggleLink() {
    if (!editor) return;
    if (editor.isActive("link")) {
      run().unsetLink().run();
      return;
    }
    const url = window.prompt("Link URL");
    if (url) run().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div className="sticky top-14 z-10 flex-none border-b border-line bg-bg">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="flex h-12 items-center gap-0.5 overflow-x-auto pr-10 pl-3 [scrollbar-width:none] md:px-6"
      >
        <Tool label="Undo" disabled={!state.canUndo} onClick={() => run().undo().run()}>
          <UndoIcon size={18} />
        </Tool>
        <Tool label="Redo" disabled={!state.canRedo} onClick={() => run().redo().run()}>
          <RedoIcon size={18} />
        </Tool>

        <Divider />
        <Tool label="Heading 1" active={state.h1} onClick={() => run().toggleHeading({ level: 1 }).run()}>
          <TextGlyph>H1</TextGlyph>
        </Tool>
        <Tool label="Heading 2" active={state.h2} onClick={() => run().toggleHeading({ level: 2 }).run()}>
          <TextGlyph>H2</TextGlyph>
        </Tool>
        <Tool label="Heading 3" active={state.h3} onClick={() => run().toggleHeading({ level: 3 }).run()}>
          <TextGlyph>H3</TextGlyph>
        </Tool>

        <Divider />
        <Tool label="Bold" active={state.bold} onClick={() => run().toggleBold().run()}>
          <TextGlyph className="font-bold">B</TextGlyph>
        </Tool>
        <Tool label="Italic" active={state.italic} onClick={() => run().toggleItalic().run()}>
          <TextGlyph className="font-serif text-base italic">I</TextGlyph>
        </Tool>
        <Tool label="Underline" active={state.underline} onClick={() => run().toggleUnderline().run()}>
          <TextGlyph className="underline underline-offset-2">U</TextGlyph>
        </Tool>
        <Tool label="Strikethrough" active={state.strike} onClick={() => run().toggleStrike().run()}>
          <TextGlyph className="line-through">S</TextGlyph>
        </Tool>
        <Tool label="Inline code" active={state.code} onClick={() => run().toggleCode().run()}>
          <CodeIcon size={18} />
        </Tool>
        <Tool label="Link" active={state.link} onClick={toggleLink}>
          <LinkIcon size={18} />
        </Tool>

        <Divider />
        <Tool label="Bullet list" active={state.bulletList} onClick={() => run().toggleBulletList().run()}>
          <BulletListIcon size={18} />
        </Tool>
        <Tool label="Numbered list" active={state.orderedList} onClick={() => run().toggleOrderedList().run()}>
          <OrderedListIcon size={18} />
        </Tool>
        <Tool label="Checklist" active={state.taskList} onClick={() => run().toggleTaskList().run()}>
          <ChecklistIcon size={18} />
        </Tool>

        <Divider />
        <Tool label="Quote" active={state.blockquote} onClick={() => run().toggleBlockquote().run()}>
          <QuoteIcon size={18} />
        </Tool>
        <Tool label="Code block" active={state.codeBlock} onClick={() => run().toggleCodeBlock().run()}>
          <CodeBlockIcon size={18} />
        </Tool>
        <Tool label="Divider" onClick={() => run().setHorizontalRule().run()}>
          <DividerIcon size={18} />
        </Tool>
      </div>
      {/* Phones: fade on the right hints that the toolbar scrolls to more tools. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-bg to-transparent md:hidden"
      />
    </div>
  );
}

function Tool({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-10 min-w-10 flex-none cursor-pointer items-center justify-center rounded-lg px-2 disabled:cursor-default md:h-9 md:min-w-9 disabled:opacity-35 ${
        active ? "bg-accent/12 text-accent" : "text-ink-2 hover:bg-ink/5"
      }`}
    >
      {children}
    </button>
  );
}

function TextGlyph({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`text-sm font-semibold ${className}`}>{children}</span>;
}

function Divider() {
  return <span className="mx-1.5 h-5 w-px flex-none bg-line-2" aria-hidden="true" />;
}
