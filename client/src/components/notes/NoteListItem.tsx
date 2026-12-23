import Link from "next/link";
import { ChevronRightIcon, FileIcon, ShapesIcon } from "@/components/icons";
import { Tag } from "@/components/ui/Tag";
import type { Note } from "@/lib/types";

const PREVIEW_LENGTH = 140;

function preview(note: Note): string {
  if (note.kind === "drawing") return "Drawing";
  // `plainText` can be missing on notes saved before the rich text editor.
  const text = (note.plainText ?? "").replace(/\s+/g, " ").trim();
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text;
}

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** One note in a list: type icon, title, preview, time, tags. */
export function NoteListItem({ note }: { note: Note }) {
  const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
  const text = preview(note);
  const tags = note.kind === "text" ? note.tags : [];

  return (
    <Link
      href={`/notes/${note.id}`}
      className="flex items-start gap-3.5 border-b border-line py-4 last:border-b-0 hover:bg-panel/60 md:gap-4 md:px-2"
    >
      <span className="mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-3">
          <span className="truncate font-serif text-[19px] text-ink">{note.title}</span>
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
      <ChevronRightIcon size={18} className="mt-2.5 hidden text-ink-3 md:block" />
    </Link>
  );
}
