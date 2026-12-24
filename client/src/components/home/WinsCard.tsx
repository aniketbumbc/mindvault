import Link from "next/link";
import { StarIcon } from "@/components/icons";
import { DashboardCard } from "@/components/personal/DashboardCard";
import { ButtonLink } from "@/components/ui/Button";
import type { Note } from "@/lib/types";

const SHOWN = 4;

/** Notes starred as wins this week. */
export function WinsCard({ wins }: { wins: Note[] }) {
  return (
    <DashboardCard
      title="Wins this week"
      Icon={StarIcon}
      footer={<ButtonLink href="/timeline?wins=1">All wins</ButtonLink>}
    >
      {wins.length === 0 ? (
        <>
          <p className="text-sm text-ink-3">No wins yet this week.</p>
          <p className="mt-1 text-xs text-ink-3">Star a note in the Timeline to see it here.</p>
        </>
      ) : (
        <ul>
          {wins.slice(0, SHOWN).map((note) => (
            <li key={note.id} className="border-t border-line first:border-t-0">
              <Link href={`/notes/${note.id}`} className="flex items-center gap-3 py-2.5 hover:text-accent">
                <StarIcon size={15} className="flex-none text-star" />
                <span className="min-w-0 flex-1 truncate font-serif text-[15px] text-ink">{note.title}</span>
                <span className="flex-none text-xs text-ink-3">
                  {new Date(note.createdAt).toLocaleDateString("en-GB", { weekday: "short" })}
                </span>
              </Link>
            </li>
          ))}
          {wins.length > SHOWN && <li className="pt-1 text-xs text-ink-3">+{wins.length - SHOWN} more</li>}
        </ul>
      )}
    </DashboardCard>
  );
}
