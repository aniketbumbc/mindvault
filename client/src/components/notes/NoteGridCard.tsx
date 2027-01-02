import Link from "next/link";
import { BookmarkIcon, FileIcon, ShapesIcon } from "@/components/icons";
import { Tag } from "@/components/ui/Tag";
import { timeLabel } from "@/lib/dates";
import type { Note } from "@/lib/types";
import { notePreview } from "./NoteListItem";

const MAX_TAGS = 1;

interface NoteGridCardProps {
  note: Note;
  /** When given, shows a bookmark button in the top-right corner. */
  onToggleBookmark?: (note: Note) => void;
  /** Bottom-right label: the time (Today) or the date (Bookmarks). */
  meta?: "time" | "date";
  /** Small card: icon, time and two lines of text; the note's name shows on hover (Today). */
  compact?: boolean;
}

/** A note as a card for the grid pages: icon, title, preview, tags, time or date. */
export function NoteGridCard({ note, onToggleBookmark, meta = "time", compact = false }: NoteGridCardProps) {
  const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
  const title = note.title || "Untitled";
  const text = notePreview(note, 140);
  const tags = note.kind === "text" ? note.tags : [];
  const when =
    meta === "time"
      ? timeLabel(note.createdAt)
      : new Date(note.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className={`group relative ${compact ? "h-full" : "aspect-square"}`}>
      {/* The link fills the card; the bookmark button sits on top (a button can't live inside a link). */}
      <Link
        href={`/notes/${note.id}`}
        className={`flex h-full flex-col overflow-hidden border border-surface-line bg-surface shadow-card transition-shadow hover:shadow-raised ${
          compact ? "rounded-[14px] p-2.5" : "rounded-[18px] p-3"
        }`}
      >
        {compact ? (
          <>
            <span className="flex items-center gap-2 pr-7">
              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-lg bg-accent/12 text-accent">
                <Icon size={13} />
              </span>
              <span className="text-[10px] whitespace-nowrap text-ink-3">{when}</span>
            </span>
            <span className="sr-only">{title}</span>
            {/* Two lines tall even for short notes, so cards line up. An empty note shows its name. */}
            <span className="mt-2 line-clamp-2 min-h-[2lh] text-xs leading-normal wrap-anywhere text-ink">
              {text || title}
            </span>
            {tags.length > 0 && (
              <span className="mt-1.5 flex max-h-[26px] flex-wrap overflow-hidden">
                <Tag label={tags[0]} />
              </span>
            )}
          </>
        ) : (
          <>
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
              <Icon size={16} />
            </span>
            <span className="mt-2 line-clamp-2 text-[13px] leading-snug font-semibold text-ink">
              {title}
            </span>
            {text && (
              <span className="mt-1 line-clamp-3 min-h-0 text-[11px] leading-normal text-ink-2">{text}</span>
            )}
            <span className="mt-auto flex items-end justify-between gap-2 pt-2">
              <span className="flex max-h-[26px] min-w-0 flex-wrap gap-1.5 overflow-hidden">
                {tags.slice(0, MAX_TAGS).map((tag) => (
                  <Tag key={tag} label={tag} />
                ))}
              </span>
              <span className="flex-none text-[10px] whitespace-nowrap text-ink-3">{when}</span>
            </span>
          </>
        )}
      </Link>

      {compact && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[calc(100%+6px)] left-0 z-40 line-clamp-2 max-w-full rounded-lg bg-accent-strong px-2 py-1 text-[11px] font-medium wrap-anywhere text-white opacity-0 shadow-raised transition-opacity duration-150 group-hover:opacity-100 group-has-focus-visible:opacity-100"
        >
          {title}
        </span>
      )}

      {onToggleBookmark ? (
        <button
          type="button"
          onClick={() => onToggleBookmark(note)}
          aria-pressed={Boolean(note.bookmarked)}
          aria-label={note.bookmarked ? "Remove bookmark" : "Bookmark"}
          title={note.bookmarked ? "Remove bookmark" : "Bookmark"}
          className={`absolute top-1.5 right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] hover:bg-ink/5 ${
            note.bookmarked ? "text-accent" : "text-line-2 hover:text-ink-3"
          }`}
        >
          <BookmarkIcon size={15} fill={note.bookmarked ? "currentColor" : "none"} />
        </button>
      ) : (
        note.bookmarked && (
          <span className="absolute top-3 right-3 text-accent" title="Bookmarked">
            <BookmarkIcon size={14} fill="currentColor" />
            <span className="sr-only">Bookmarked</span>
          </span>
        )
      )}
    </div>
  );
}

/** Shimmer placeholders while a grid loads, the same shape as the cards. */
export function NoteGridSkeleton({ count = 12, compact = false }: { count?: number; compact?: boolean }) {
  return (
    <div aria-label="Loading notes" className={NOTE_GRID_CLASS}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`shimmer bg-line/60 ${compact ? "h-[86px] rounded-[14px]" : "aspect-square rounded-[18px]"}`} />
      ))}
    </div>
  );
}

/** Responsive card grid: 2 columns on phones, then as many ~140px columns as fit. */
export const NOTE_GRID_CLASS = "grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(140px,1fr))] md:gap-3";
