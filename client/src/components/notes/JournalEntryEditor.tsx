"use client";

import { useRouter } from "next/navigation";
import { Suspense, use, useState } from "react";
import { browser } from "react-dom";
import { JOURNAL_PROMPT, JOURNAL_TAG, journalTitle } from "@/lib/journal";
import { DrawingNoteEditor } from "./DrawingNoteEditor";
import { NoteMessage } from "./SavedNoteEditor";
import { TextNoteEditor } from "./TextNoteEditor";

/**
 * Today's journal entry, written or drawn: a Personal note titled "Journal · 31 Dec 2026"
 * and tagged "journal". A written entry shows today's prompt as its placeholder.
 * After saving, it goes back to Personal Home, where the Journal card lists the entry.
 */
export function JournalEntryEditor({ kind = "text" }: { kind?: "text" | "drawing" }) {
  return (
    <Suspense fallback={<NoteMessage title="Opening journal…" />}>
      <BrowserJournalEntryEditor kind={kind} />
    </Suspense>
  );
}

/** Browser-only, so the title uses the reader's own date (not the server's). */
function BrowserJournalEntryEditor({ kind }: { kind: "text" | "drawing" }) {
  use(browser("The journal title uses today's date from the browser's clock."));
  const [title] = useState(() => journalTitle(new Date()));
  const router = useRouter();
  const backHome = () => router.push("/");

  if (kind === "drawing") {
    return (
      <DrawingNoteEditor workspace="personal" initialTitle={title} initialTags={[JOURNAL_TAG]} onSaved={backHome} />
    );
  }
  return (
    <TextNoteEditor
      workspace="personal"
      initialTitle={title}
      initialTags={[JOURNAL_TAG]}
      placeholder={JOURNAL_PROMPT}
      onSaved={backHome}
    />
  );
}
