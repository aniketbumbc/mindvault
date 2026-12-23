"use client";

import { useEffect, useState } from "react";
import { dayKey } from "@/lib/dates";
import { listNotesBetween } from "@/lib/notes-store";
import type { Note, NoteFilter } from "@/lib/types";

/** Notes in [from, to) grouped by day key. `null` while loading. */
export function useNotesBetween(filter: NoteFilter, from: Date, to: Date) {
  const [byDay, setByDay] = useState<Map<string, Note[]> | null>(null);
  const fromTime = from.getTime();
  const toTime = to.getTime();

  useEffect(() => {
    let cancelled = false;
    listNotesBetween(filter, new Date(fromTime), new Date(toTime)).then((notes) => {
      if (cancelled) return;
      const map = new Map<string, Note[]>();
      for (const n of notes) {
        const key = dayKey(new Date(n.createdAt));
        map.set(key, [...(map.get(key) ?? []), n]);
      }
      setByDay(map);
    });
    return () => {
      cancelled = true;
    };
  }, [filter, fromTime, toTime]);

  return byDay;
}
