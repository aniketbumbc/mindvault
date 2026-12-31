import { snippetParts } from "@/lib/notes-store";

/** A search snippet with the matched words highlighted. Rendered as text, never as HTML. */
export function SearchSnippet({ snippet, className = "" }: { snippet: string; className?: string }) {
  return (
    <span className={className}>
      {snippetParts(snippet).map((part, i) =>
        part.match ? (
          <mark key={i} className="rounded-[3px] bg-accent/15 px-0.5 font-semibold text-ink">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </span>
  );
}
