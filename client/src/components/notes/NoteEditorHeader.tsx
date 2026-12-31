import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { NoteBookmarkButton } from "./NoteBookmarkButton";
import { NoteDeleteButton } from "./NoteDeleteButton";

/** "conflict": the note was saved elsewhere (e.g. another tab); saving again overwrites it. */
export type SaveStatus = "idle" | "saving" | "saved" | "error" | "conflict";

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: "Not saved",
  saving: "Saving…",
  saved: "Saved",
  error: "Couldn't save",
  conflict: "Changed in another tab. Save again to overwrite.",
};

const MOBILE_BUTTON_TEXT: Record<SaveStatus, string> = {
  idle: "Save",
  saving: "Saving…",
  saved: "Saved",
  error: "Retry",
  conflict: "Overwrite",
};

interface NoteEditorHeaderProps {
  title: string;
  onTitleChange: (title: string) => void;
  status: SaveStatus;
  onSave: () => void;
  canSave?: boolean;
  /** Saved note id; undefined for a new note (bookmark disabled until saved). */
  noteId?: string;
  bookmarked?: boolean;
}

/** Top bar shared by the text and drawing editors: back, title, status, bookmark, bin, Save. */
export function NoteEditorHeader({
  title,
  onTitleChange,
  status,
  onSave,
  canSave = true,
  noteId,
  bookmarked = false,
}: NoteEditorHeaderProps) {
  return (
    <div className="sticky top-0 z-20 flex h-14 flex-none items-center gap-2 border-b border-line bg-bg px-3 md:gap-3 md:px-6">
      <Link
        href="/"
        aria-label="Back to home"
        className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] text-ink-2 hover:bg-ink/5"
      >
        <ArrowLeftIcon size={20} />
      </Link>
      <input
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Untitled"
        aria-label="Note title"
        className="min-w-0 flex-1 bg-transparent font-serif text-xl text-ink outline-none placeholder:text-ink-3 md:text-[20px]"
      />
      <span
        aria-live="polite"
        className={`hidden text-xs sm:inline ${status === "error" || status === "conflict" ? "text-star" : "text-ink-3"}`}
      >
        {STATUS_TEXT[status]}
      </span>
      <NoteBookmarkButton noteId={noteId} initial={bookmarked} />
      <NoteDeleteButton noteId={noteId} />
      <Button variant="primary" onClick={onSave} disabled={!canSave || status === "saving"} className="disabled:opacity-50">
        {/* Phones have no room for the status text, so the button carries it. */}
        <span className="sm:hidden">{MOBILE_BUTTON_TEXT[status]}</span>
        <span className="hidden sm:inline">{status === "conflict" ? "Overwrite" : "Save"}</span>
      </Button>
    </div>
  );
}
