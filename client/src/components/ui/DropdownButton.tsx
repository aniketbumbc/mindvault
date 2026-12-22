import { ChevronDownIcon } from "@/components/icons";

/** Pill button with a chevron. Static for now: no menu opens yet. */
export function DropdownButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-line-2 bg-card px-4 text-[13px] font-medium text-ink-2"
    >
      {label}
      <ChevronDownIcon size={14} className="text-ink-3" />
    </button>
  );
}
