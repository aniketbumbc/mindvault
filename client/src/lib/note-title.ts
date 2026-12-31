const SNIPPET_LENGTH = 10;

/**
 * Name for a note saved without one: date, time and the start of its text,
 * e.g. "31 Dec 2026, 2:05 pm · Buy milk a…". With no text: "31 Dec 2026, 2:05 pm".
 */
export function autoNoteTitle(text: string, now: Date = new Date()): string {
  const date = now.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const time = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const stamp = `${date}, ${time}`;

  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return stamp;
  const snippet = clean.length > SNIPPET_LENGTH ? `${clean.slice(0, SNIPPET_LENGTH).trimEnd()}…` : clean;
  return `${stamp} · ${snippet}`;
}
