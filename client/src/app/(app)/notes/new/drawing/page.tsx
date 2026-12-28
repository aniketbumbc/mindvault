import type { Metadata } from "next";
import { DrawingNoteEditor } from "@/components/notes/DrawingNoteEditor";

export const metadata: Metadata = { title: "New drawing · Manova" };

export default function NewDrawingNotePage() {
  return <DrawingNoteEditor />;
}
