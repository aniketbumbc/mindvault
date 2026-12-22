import Link from "next/link";
import { ChevronRightIcon, StarIcon } from "@/components/icons";
import { Tag } from "@/components/ui/Tag";
import type { ActivityEntry } from "@/lib/types";

/**
 * Mobile: stacked card —  dot | date ........ ★ n
 *                              | title (wraps)
 *                              | tags
 * md+:   one line — dot | date | title | tags | ★ n | ›
 */
export function ActivityRow({ entry, isLast }: { entry: ActivityEntry; isLast: boolean }) {
  return (
    <Link
      href={`/notes/${entry.id}`}
      className={[
        "relative grid items-start gap-x-2 gap-y-1.5 border-b border-line py-3 hover:bg-panel/60",
        "grid-cols-[22px_minmax(0,1fr)_auto] [grid-template-areas:'dot_date_wins'_'._title_title'_'._tags_tags']",
        "md:min-h-[50px] md:grid-cols-[34px_126px_minmax(0,1fr)_auto_64px_24px] md:items-center md:py-0",
        "md:[grid-template-areas:'dot_date_title_tags_wins_chev']",
      ].join(" ")}
    >
      {/* Timeline rail: runs from this dot down to the next row's dot */}
      {!isLast && (
        <span className="absolute top-[19px] left-2 h-full w-0.5 bg-timeline md:top-1/2" aria-hidden="true" />
      )}
      <span className="relative z-[1] mt-1.5 ml-0.5 h-[11px] w-[11px] rounded-full bg-star [grid-area:dot] md:mt-0" />
      <span className="font-serif text-[15px] text-ink-3 [grid-area:date] md:text-[17px]">{entry.date}</span>
      <span className="font-serif text-[17px] leading-snug text-ink [grid-area:title] md:truncate md:text-[18.5px]">
        {entry.title}
      </span>
      <span className="flex flex-wrap gap-2 [grid-area:tags]">
        {entry.tags.map((tag) => (
          <Tag key={tag} label={tag} />
        ))}
      </span>
      <span className="flex justify-end [grid-area:wins]">
        {entry.wins > 0 && (
          <span className="inline-flex items-center gap-1.5 font-serif text-[17px] text-ink">
            <StarIcon size={18} className="text-star" />
            {entry.wins}
          </span>
        )}
      </span>
      <ChevronRightIcon size={18} className="hidden text-ink-3 [grid-area:chev] md:block" />
    </Link>
  );
}
