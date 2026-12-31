"use client";

import { useEffect, useState } from "react";
import { MoonIcon, PencilIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { dayHeading } from "@/lib/dates";
import { JOURNAL_PROMPT, latestJournalEntry } from "@/lib/journal";
import { DashboardCard } from "./DashboardCard";

/** Today's prompt, a button to write today's entry, and when the last entry was. */
export function JournalCard() {
  // undefined: loading; null: no entries yet; string: "Today", "Yesterday", "Monday 21 December".
  const [lastEntry, setLastEntry] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    latestJournalEntry()
      .then((note) => {
        if (!cancelled) setLastEntry(note ? dayHeading(new Date(note.createdAt), new Date()) : null);
      })
      .catch((err) => {
        console.error("Could not load the last journal entry", err);
        if (!cancelled) setLastEntry(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardCard
      title="Journal"
      Icon={MoonIcon}
      footer={
        <>
          <ButtonLink href="/notes/new/journal" variant="primary">
            <PencilIcon size={15} />
            Write today&apos;s entry
          </ButtonLink>
          {lastEntry !== undefined && (
            <span className="text-[12px] text-ink-2">
              {lastEntry ? `Last entry: ${lastEntry}` : "No entries yet"}
            </span>
          )}
        </>
      }
    >
      <p className="text-[12px] text-ink-2">Today&apos;s prompt</p>
      <p className="mt-1.5 font-serif text-[20px] leading-snug text-ink italic md:text-2xl">{JOURNAL_PROMPT}</p>
    </DashboardCard>
  );
}
