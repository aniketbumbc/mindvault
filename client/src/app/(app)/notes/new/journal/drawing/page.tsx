import type { Metadata } from "next";
import { JournalEntryEditor } from "@/components/notes/JournalEntryEditor";

export const metadata: Metadata = { title: "Journal drawing · Manova" };

export default function NewJournalDrawingPage() {
  return <JournalEntryEditor kind="drawing" />;
}
