"use client";

interface SwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <label className="inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-full border border-accent/25 bg-card px-3.5 text-[12px] font-medium text-ink-2">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-block h-[22px] w-[38px] cursor-pointer rounded-full transition-colors ${
          checked ? "bg-accent-strong" : "bg-accent/35"
        }`}
      >
        <span
          className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-[left] ${
            checked ? "left-[19px]" : "left-[3px]"
          }`}
        />
      </button>
    </label>
  );
}
