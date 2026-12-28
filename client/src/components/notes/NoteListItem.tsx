import Link from "next/link";
import { BookmarkIcon, FileIcon, ShapesIcon } from "@/components/icons";
import { Tag } from "@/components/ui/Tag";
import { timeLabel } from "@/lib/dates";
import type { Note } from "@/lib/types";

const PREVIEW_LENGTH = 140;

/** Short plain-text preview of a note ("Drawing" for drawings). Shared with NoteGridCard. */
export function notePreview(note: Note, length = PREVIEW_LENGTH): string {
  if (note.kind === "drawing") return "Drawing";
  // `plainText` can be missing on notes saved before the rich text editor.
  const text = (note.plainText ?? "").replace(/\s+/g, " ").trim();
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

interface NoteListItemProps {
  note: Note;
  /** When given, shows a bookmark button to bookmark/unbookmark the note. */
  onToggleBookmark?: (note: Note) => void;
  /** "row" (default): a divided list row. "card": its own rounded card (Home). */
  variant?: "row" | "card";
}

/** One note in a list: type icon, title, preview, time, tags, optional bookmark button. */
export function NoteListItem({ note, onToggleBookmark, variant = "row" }: NoteListItemProps) {
  const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
  const text = notePreview(note);
  const tags = note.kind === "text" ? note.tags : [];

  return (
    <div
      className={`flex items-start gap-1 ${
        variant === "card"
          ? "rounded-[20px] border border-surface-line bg-surface px-3 shadow-card transition-shadow hover:shadow-raised md:px-4"
          : "border-b border-line last:border-b-0 hover:bg-panel/60 md:px-2"
      }`}
    >
      {/* The link and the star are siblings: a button can't live inside a link. */}
      <Link href={`/notes/${note.id}`} className="flex min-w-0 flex-1 items-start gap-3.5 py-4 md:gap-4">
        <span
          className={`mt-0.5 flex flex-none items-center justify-center bg-accent/12 text-accent ${
            variant === "card" ? "h-11 w-11 rounded-[14px]" : "h-9 w-9 rounded-[10px]"
          }`}
        >
          <Icon size={variant === "card" ? 20 : 18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-3">
            <span
              className={`truncate text-ink ${variant === "card" ? "text-[15px] font-semibold" : "font-serif text-[17px]"}`}
            >
              {note.title}
            </span>
            <span className="ml-auto flex-none text-xs text-ink-3">{timeLabel(note.createdAt)}</span>
          </span>
          {text && <span className="mt-0.5 line-clamp-2 block text-sm leading-relaxed text-ink-2">{text}</span>}
          {tags.length > 0 && (
            <span className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <Tag key={tag} label={tag} />
              ))}
            </span>
          )}
        </span>
      </Link>

      {onToggleBookmark ? (
        <button
          type="button"
          onClick={() => onToggleBookmark(note)}
          aria-pressed={Boolean(note.bookmarked)}
          aria-label={note.bookmarked ? "Remove bookmark" : "Bookmark"}
          title={note.bookmarked ? "Remove bookmark" : "Bookmark"}
          className={`mt-3 flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-[10px] hover:bg-ink/5 ${
            note.bookmarked ? "text-accent" : "text-line-2 hover:text-ink-3"
          }`}
        >
          <BookmarkIcon size={19} fill={note.bookmarked ? "currentColor" : "none"} />
        </button>
      ) : (
        note.bookmarked && (
          <span className="mt-5 flex-none text-accent" title="Bookmarked">
            <BookmarkIcon size={17} fill="currentColor" />
            <span className="sr-only">Bookmarked</span>
          </span>
        )
      )}
    </div>
  );
}
