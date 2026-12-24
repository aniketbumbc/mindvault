import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

interface PeriodNavProps {
  label: string;
  total: number | null;
  onPrev: () => void;
  onNext: () => void;
  /** Already showing the current week/month. */
  atCurrent: boolean;
  currentLabel: string; // "This week" / "This month"
  onCurrent: () => void;
}

/** ‹ 15 – 21 Dec 2026 › with a count and a jump back to the current period. */
export function PeriodNav({ label, total, onPrev, onNext, atCurrent, currentLabel, onCurrent }: PeriodNavProps) {
  const arrow =
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-ink-2 hover:bg-ink/5 disabled:cursor-default disabled:opacity-35";
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Previous" onClick={onPrev} className={arrow}>
          <ChevronLeftIcon size={18} />
        </button>
        <h2 className="min-w-0 px-1 font-serif text-xl text-ink md:text-[20px]">{label}</h2>
        <button type="button" aria-label="Next" onClick={onNext} disabled={atCurrent} className={arrow}>
          <ChevronRightIcon size={18} />
        </button>
      </div>
      <div className="flex items-center gap-3 text-sm text-ink-3">
        {total !== null && (
          <span>
            {total} {total === 1 ? "note" : "notes"}
          </span>
        )}
        {!atCurrent && (
          <button type="button" onClick={onCurrent} className="cursor-pointer font-medium text-accent hover:underline">
            {currentLabel}
          </button>
        )}
      </div>
    </div>
  );
}
