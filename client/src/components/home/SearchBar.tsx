import { SearchIcon } from "@/components/icons";

export function SearchBar() {
  return (
    <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-line bg-card px-4 shadow-card text-sm text-ink-3 md:w-[340px] md:flex-none">
      <SearchIcon size={18} strokeWidth={1.7} />
      <input
        type="search"
        placeholder="Search notes, projects…"
        aria-label="Search notes and projects"
        className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 md:text-sm"
      />
      <kbd className="hidden rounded-full bg-panel px-2.5 py-1 font-sans text-xs text-ink-2 md:inline">⌘ K</kbd>
    </label>
  );
}
