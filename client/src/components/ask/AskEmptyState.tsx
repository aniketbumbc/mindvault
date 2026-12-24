import { SparkleIcon } from "@/components/icons";

/** Shown before the first question: what Ask does + suggested questions. */
export function AskEmptyState({ suggestions, onPick }: { suggestions: string[]; onPick: (q: string) => void }) {
  return (
    <div className="flex flex-col items-center py-10 text-center md:py-16">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/12 text-accent">
        <SparkleIcon size={24} />
      </span>
      <h2 className="mt-4 font-serif text-2xl text-ink md:text-[25px]">Ask your notes anything</h2>
      <p className="mt-2 max-w-[420px] text-sm leading-relaxed text-ink-3">
        Answers come from what you&apos;ve written, and link back to the notes they came from.
      </p>
      <div className="mt-7 flex w-full flex-col gap-2 sm:w-auto sm:items-center">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="cursor-pointer rounded-xl border border-line-2 bg-card px-4 py-2.5 text-left text-sm text-ink-2 hover:border-accent/45 hover:text-ink sm:text-center"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
