import Link from "next/link";
import { FileIcon, ShapesIcon, SparkleIcon } from "@/components/icons";
import type { AskMessage, AskSource } from "@/lib/types";

/** One message: your question (right bubble) or an answer (left, with sources). */
export function ChatMessage({ message }: { message: AskMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-accent/10 px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-ink">
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-accent/12 text-accent">
        <SparkleIcon size={16} />
      </span>
      <div className="min-w-0 flex-1 pt-1">
        {message.status === "thinking" ? (
          <p className="flex items-center gap-1.5 font-serif text-lg text-ink-3" aria-live="polite">
            Thinking
            <span className="flex gap-1" aria-hidden="true">
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-3"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </span>
          </p>
        ) : (
          <>
            <p
              className={`font-serif text-lg leading-relaxed whitespace-pre-wrap ${
                message.status === "error" ? "text-personal" : "text-ink"
              }`}
            >
              {message.text}
            </p>
            {message.sources.length > 0 && <Sources sources={message.sources} />}
          </>
        )}
      </div>
    </div>
  );
}

function Sources({ sources }: { sources: AskSource[] }) {
  return (
    <div className="mt-3">
      <p className="mb-2 text-xs font-medium tracking-[0.06em] text-ink-3 uppercase">Sources</p>
      <ul className="flex flex-wrap gap-2">
        {sources.map((s) => {
          const Icon = s.kind === "drawing" ? ShapesIcon : FileIcon;
          return (
            <li key={s.noteId} className="max-w-full">
              <Link
                href={`/notes/${s.noteId}`}
                className="flex max-w-full items-center gap-2 rounded-full border border-line-2 bg-card py-1.5 pr-3.5 pl-2.5 text-[13px] text-ink-2 hover:border-accent/45 hover:text-ink"
              >
                <Icon size={14} className="text-accent" />
                <span className="truncate">{s.title}</span>
                <span className="flex-none text-ink-3">
                  · {new Date(s.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
