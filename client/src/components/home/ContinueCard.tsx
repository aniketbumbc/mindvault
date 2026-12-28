import Link from "next/link";
import { FileIcon, PencilIcon, PlusIcon, ShapesIcon } from "@/components/icons";
import { DashboardCard } from "@/components/personal/DashboardCard";
import { ButtonLink } from "@/components/ui/Button";
import { relativeTime } from "@/lib/dates";
import type { Note } from "@/lib/types";

/** The notes you edited most recently: "what was I working on?" */
export function ContinueCard({ notes, now }: { notes: Note[]; now: Date }) {
  return (
    <DashboardCard
      title="Recent Notes"
      Icon={PencilIcon}
      footer={
        <ButtonLink href="/notes/new">
          <PlusIcon size={15} />
          New note
        </ButtonLink>
      }
    >
      {notes.length === 0 ? (
        <p className="text-sm text-ink-3">Notes you edit will show up here.</p>
      ) : (
        <ul>
          {notes.map((note) => {
            const Icon = note.kind === "drawing" ? ShapesIcon : FileIcon;
            return (
              <li key={note.id} className="border-t border-line first:border-t-0">
                <Link href={`/notes/${note.id}`} className="flex items-center gap-3 py-2.5 hover:text-accent">
                  <Icon size={16} className="flex-none text-accent" />
                  <span className="min-w-0 flex-1 truncate font-serif text-[15px] text-ink">{note.title}</span>
                  <span className="flex-none text-xs text-ink-3">{relativeTime(note.updatedAt, now)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
