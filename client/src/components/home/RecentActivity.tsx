"use client";

import { useState } from "react";
import { ListIcon } from "@/components/icons";
import { Card } from "@/components/ui/Card";
import type { ActivityEntry } from "@/lib/types";
import { ActivityFilters } from "./ActivityFilters";
import { ActivityRow } from "./ActivityRow";

export function RecentActivity({ entries }: { entries: ActivityEntry[] }) {
  const [winsOnly, setWinsOnly] = useState(false);
  const visible = winsOnly ? entries.filter((e) => e.wins > 0) : entries;

  return (
    <Card className="mx-4 mt-4 mb-6 px-4 pt-5 pb-2.5 md:mx-10 md:mt-[18px] md:mb-9 md:px-7 md:pt-[22px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3.5">
        <h2 className="flex items-center gap-3 font-serif text-[22px] font-normal text-ink md:gap-3.5 md:text-[28px]">
          <ListIcon size={24} className="md:hidden" />
          <ListIcon size={28} className="hidden md:block" />
          Recent activity
        </h2>
        <ActivityFilters winsOnly={winsOnly} onWinsOnlyChange={setWinsOnly} />
      </div>

      <div>
        {visible.map((entry, i) => (
          <ActivityRow key={entry.id} entry={entry} isLast={i === visible.length - 1} />
        ))}
        {visible.length === 0 && (
          <p className="py-6 text-center font-serif text-lg text-ink-3">Nothing to show yet.</p>
        )}
      </div>
    </Card>
  );
}
