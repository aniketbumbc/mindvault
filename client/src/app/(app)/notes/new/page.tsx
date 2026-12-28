import type { Metadata } from "next";
import { TextNoteEditor } from "@/components/notes/TextNoteEditor";

export const metadata: Metadata = { title: "New note · Manova" };

export default function NewTextNotePage() {
  return <TextNoteEditor />;
}
