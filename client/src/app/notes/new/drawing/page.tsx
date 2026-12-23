import type { Metadata } from "next";
import { DrawingNoteEditor } from "@/components/notes/DrawingNoteEditor";

export const metadata: Metadata = { title: "New drawing · Second Brain" };

export default function NewDrawingNotePage() {
  return <DrawingNoteEditor />;
}
