import type { Metadata } from "next";
import { JournalEntryEditor } from "@/components/notes/JournalEntryEditor";

export const metadata: Metadata = { title: "Journal · Manova" };

export default function NewJournalEntryPage() {
  return <JournalEntryEditor />;
}
