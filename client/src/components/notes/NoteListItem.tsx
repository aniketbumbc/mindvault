import Link from "next/link";
import { FileIcon, ShapesIcon, StarIcon } from "@/components/icons";
import { Tag } from "@/components/ui/Tag";
import { timeLabel } from "@/lib/dates";
import type { Note } from "@/lib/types";

const PREVIEW_LENGTH = 140;

function preview(note: Note): string {
  if (note.kind === "drawing") return "Drawing";
  // `plainText` can be missing on notes saved before the rich text editor.
  const text = (note.plainText ?? "").replace(/\s+/g, " ").trim();
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text;
}

interface NoteListItemProps {
  note: Note;
  /** When given, shows a star button to mark/unmark the note as a win. */
  onToggleWin?: (note: Note) => void;
  /** "row" (default): a divided list row. "card": its own rounded card (Home). */
  variant?: "row" | "card";
}

/** One note in a list: type icon, title, preview, time, tags, optional win star. */
export function NoteListItem({ note, onToggleWin, variant = "row" }: NoteListItemProps) {
  const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
  const text = preview(note);
  const tags = note.kind === "text" ? note.tags : [];

  return (
    <div
      className={`flex items-start gap-1 ${
        variant === "card"
          ? "rounded-[20px] border border-line bg-card px-3 shadow-card transition-shadow hover:shadow-raised md:px-4"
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

      {onToggleWin ? (
        <button
          type="button"
          onClick={() => onToggleWin(note)}
          aria-pressed={Boolean(note.win)}
          aria-label={note.win ? "Unmark as win" : "Mark as win"}
          title={note.win ? "Unmark as win" : "Mark as win"}
          className={`mt-3 flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-[10px] hover:bg-ink/5 ${
            note.win ? "text-star" : "text-line-2 hover:text-ink-3"
          }`}
        >
          <StarIcon size={19} fill={note.win ? "currentColor" : "none"} />
        </button>
      ) : (
        note.win && (
          <span className="mt-5 flex-none text-star" title="Win">
            <StarIcon size={17} />
            <span className="sr-only">Win</span>
          </span>
        )
      )}
    </div>
  );
}
