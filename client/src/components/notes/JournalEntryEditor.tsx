"use client";

import { Suspense, use, useState } from "react";
import { browser } from "react-dom";
import { JOURNAL_PROMPT, JOURNAL_TAG, journalTitle } from "@/lib/journal";
import { NoteMessage } from "./SavedNoteEditor";
import { TextNoteEditor } from "./TextNoteEditor";

/**
 * Today's journal entry: a Personal text note titled "Journal · 31 Dec 2026",
 * tagged "journal", with today's prompt as the placeholder.
 */
export function JournalEntryEditor() {
  return (
    <Suspense fallback={<NoteMessage title="Opening journal…" />}>
      <BrowserJournalEntryEditor />
    </Suspense>
  );
}

/** Browser-only, so the title uses the reader's own date (not the server's). */
function BrowserJournalEntryEditor() {
  use(browser("The journal title uses today's date from the browser's clock."));
  const [title] = useState(() => journalTitle(new Date()));

  return (
    <TextNoteEditor
      workspace="personal"
      initialTitle={title}
      initialTags={[JOURNAL_TAG]}
      placeholder={JOURNAL_PROMPT}
    />
  );
}
