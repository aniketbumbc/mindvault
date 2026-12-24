import type { Metadata } from "next";
import { Suspense } from "react";
import { NoteMessage, SavedNoteEditor } from "@/components/notes/SavedNoteEditor";

export const metadata: Metadata = { title: "Note · Second Brain" };

type Params = Promise<{ id: string }>;

/**
 * Open and edit a saved note. `params` is read inside <Suspense> (not awaited
 * here), so the page shell can be prerendered; the note loads in the browser.
 */
export default function NotePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<NoteMessage title="Opening note…" />}>
      <NoteById params={params} />
    </Suspense>
  );
}

async function NoteById({ params }: { params: Params }) {
  const { id } = await params;
  return <SavedNoteEditor id={id} />;
}
