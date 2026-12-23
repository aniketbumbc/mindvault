/**
 * "Ask my notes". The only place the UI calls to get an answer.
 *
 * Today (UI-only phase): a keyword search over notes saved in this browser.
 *   It returns the matching notes as sources and says real answers are coming.
 * Later: POST /ask { question, workspace, scope } to FastAPI, which retrieves
 *   relevant notes (embeddings), asks the LLM, and returns { text, sources }.
 */
import { listNotes } from "./notes-store";
import type { AskScope, AskSource, Note, Workspace } from "./types";

export interface AskAnswer {
  text: string;
  sources: AskSource[];
}

const MAX_SOURCES = 4;

// Common words that shouldn't count as matches.
const STOP_WORDS = new Set(
  "a an and are about did do does for from had has have how i in is it me my of on or so that the this to was we were what when where which who why with you your".split(
    " ",
  ),
);

function keywords(question: string): string[] {
  return question
    .toLowerCase()
    .split(/[^a-z0-9#-]+/)
    .map((w) => w.replace(/^#/, ""))
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function searchableText(note: Note): string {
  const body = note.kind === "text" ? `${note.plainText ?? ""} ${note.tags.join(" ")}` : "";
  return `${note.title} ${body}`.toLowerCase();
}

export async function askNotes(question: string, workspace: Workspace, scope: AskScope): Promise<AskAnswer> {
  const notes =
    scope === "both"
      ? [...(await listNotes("work")), ...(await listNotes("personal"))]
      : await listNotes(workspace);

  const words = keywords(question);
  const matches = notes
    .map((note) => {
      const text = searchableText(note);
      return { note, score: words.filter((w) => text.includes(w)).length };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || b.note.createdAt.localeCompare(a.note.createdAt))
    .slice(0, MAX_SOURCES);

  // Small pause so the "Thinking…" state is visible, like a real request.
  await new Promise((r) => setTimeout(r, 600));

  const sources = matches.map(({ note }) => ({
    noteId: note.id,
    title: note.title,
    kind: note.kind,
    createdAt: note.createdAt,
  }));

  const text =
    sources.length > 0
      ? `Full AI answers arrive once the backend is connected. For now, here ${
          sources.length === 1 ? "is the note that matches" : `are ${sources.length} notes that match`
        } your question.`
      : "I couldn't find notes that match your question yet. Try other words, or switch to “Both” to include your other workspace.";

  return { text, sources };
}
