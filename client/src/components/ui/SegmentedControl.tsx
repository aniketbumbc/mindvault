"use client";

interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** White row of tabs; the selected one is in the workspace colour (blue Work, violet Personal). */
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div className="inline-flex gap-0.5 rounded-xl border border-accent/25 bg-card p-[3px]">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`h-7 cursor-pointer rounded-[9px] px-3 text-xs ${
              active
                ? "bg-accent-strong font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,.1)]"
                : "font-medium text-ink-2 hover:bg-accent/10"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
