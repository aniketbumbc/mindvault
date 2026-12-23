"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUpIcon, LockIcon, SparkleIcon } from "@/components/icons";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

type Scope = "workspace" | "both";

const SCOPES: { value: Scope; label: string }[] = [
  { value: "workspace", label: "This workspace" },
  { value: "both", label: "Both" },
];

export function AskNotes({ suggestions }: { suggestions: string[] }) {
  const [scope, setScope] = useState<Scope>("workspace");
  const [question, setQuestion] = useState("");
  const router = useRouter();

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const q = question.trim();
    if (!q) return;
    // Continue the conversation on the Ask page, which sends ?q straight away.
    router.push(`/ask?q=${encodeURIComponent(q)}`);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <section className="mx-4 mt-4 mb-6 flex flex-col gap-3.5 rounded-card border border-line-2 bg-card px-4 pt-4 pb-4 shadow-raised md:mx-10 md:mt-[18px] md:mb-9 md:px-[22px] md:pt-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-serif text-[22px] font-normal text-ink">
          <SparkleIcon className="text-accent" />
          Ask my notes
        </h2>
        <SegmentedControl options={SCOPES} value={scope} onChange={setScope} />
      </div>

      {/* Suggestions: swipeable row on mobile, wrapping on md+ */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] *:flex-none md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setQuestion(s)}
            className="h-[34px] cursor-pointer whitespace-nowrap rounded-full border border-line-2 bg-panel px-3.5 text-[13px] text-ink-2 hover:border-accent/45"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={submit}
        className="flex items-end gap-3 rounded-2xl border border-line-2 bg-bg py-2.5 pr-2.5 pl-4 md:gap-3.5 md:py-3 md:pr-3 md:pl-[18px]"
      >
        <textarea
          aria-label="Ask my notes"
          rows={2}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask anything about your notes. Answers cite the days they came from."
          className="min-w-0 flex-1 resize-none bg-transparent font-serif text-[17px] leading-normal md:text-[19px] text-ink outline-none placeholder:text-ink-3"
        />
        <button
          type="submit"
          aria-label="Send"
          className="flex h-[46px] w-[46px] flex-none cursor-pointer items-center justify-center rounded-[14px] border border-accent-strong bg-accent-strong text-white hover:bg-accent"
        >
          <ArrowUpIcon />
        </button>
      </form>

      <p className="flex items-start gap-2 text-xs text-ink-3 md:items-center">
        <LockIcon size={13} className="mt-px md:mt-0" />
        <span>
          {scope === "workspace" ? "Searching your Work notes only." : "Searching Work and Personal notes."}
          <span className="hidden md:inline"> Press Enter to send, Shift+Enter for a new line.</span>
        </span>
      </p>
    </section>
  );
}
