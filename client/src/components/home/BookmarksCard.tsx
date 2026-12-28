import Link from "next/link";
import { BookmarkIcon } from "@/components/icons";
import { DashboardCard } from "@/components/personal/DashboardCard";
import { ButtonLink } from "@/components/ui/Button";
import type { Note } from "@/lib/types";

const SHOWN = 4;

/** Latest bookmarked notes, with a link to the full Bookmarks page. */
export function BookmarksCard({ bookmarks }: { bookmarks: Note[] }) {
  return (
    <DashboardCard
      title="Bookmarks"
      Icon={BookmarkIcon}
      footer={<ButtonLink href="/bookmarks">See all</ButtonLink>}
    >
      {bookmarks.length === 0 ? (
        <>
          <p className="text-sm text-ink-3">No bookmarks yet.</p>
          <p className="mt-1 text-xs text-ink-3">Tap the bookmark on a note to keep it here.</p>
        </>
      ) : (
        <ul>
          {bookmarks.slice(0, SHOWN).map((note) => (
            <li key={note.id} className="border-t border-line first:border-t-0">
              <Link href={`/notes/${note.id}`} className="flex items-center gap-3 py-2.5 hover:text-accent">
                <BookmarkIcon size={15} fill="currentColor" className="flex-none text-accent" />
                <span className="min-w-0 flex-1 truncate font-serif text-[15px] text-ink">{note.title}</span>
                <span className="flex-none text-xs text-ink-3">
                  {new Date(note.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
              </Link>
            </li>
          ))}
          {bookmarks.length > SHOWN && <li className="pt-1 text-xs text-ink-3">+{bookmarks.length - SHOWN} more</li>}
        </ul>
      )}
    </DashboardCard>
  );
}
