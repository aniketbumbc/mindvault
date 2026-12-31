"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { FileIcon, SearchIcon, ShapesIcon } from "@/components/icons";
import { relativeTime } from "@/lib/dates";
import { SearchSnippet } from "@/components/search/SearchSnippet";
import { searchNotes, type SearchHit } from "@/lib/notes-store";
import { useWorkspace } from "@/lib/workspace-context";

const DEBOUNCE_MS = 250;
const MAX_RESULTS = 8;

type Status = "idle" | "loading" | "done" | "error";

/**
 * Type to search the active space's notes (title, tags and text). Results drop down under the box:
 * ↑/↓ to pick one and Enter to open it; Enter with nothing picked opens /search with every match.
 * Esc closes. ⌘K / Ctrl+K focuses the box from anywhere.
 */
export function SearchBar() {
  const router = useRouter();
  const { workspace } = useWorkspace();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [open, setOpen] = useState(false);
  // Highlighted result; -1 = none (Enter then opens the full results page).
  const [active, setActive] = useState(-1);
  // When the results arrived: "5 min ago" labels are worked out from this, not during render.
  const [now, setNow] = useState<Date | null>(null);

  const trimmed = query.trim();

  // Search after a short pause; a newer query cancels the older request.
  useEffect(() => {
    if (!trimmed) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setStatus("loading");
      searchNotes(trimmed, { workspace, limit: MAX_RESULTS, signal: controller.signal }).then(
        (hits) => {
          setResults(hits);
          setActive(-1);
          setNow(new Date());
          setStatus("done");
        },
        () => {
          if (!controller.signal.aborted) setStatus("error");
        },
      );
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, workspace]);

  // ⌘K / Ctrl+K: focus this box if it's the one on screen (desktop top bar or mobile Home header).
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      const input = inputRef.current;
      if (!input || input.offsetParent === null) return; // hidden at this screen size
      e.preventDefault();
      input.focus();
      input.select();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close when clicking anywhere outside the box.
  useEffect(() => {
    if (!open) return;
    function onPointer(e: PointerEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  function change(value: string) {
    setQuery(value);
    setOpen(true);
    if (!value.trim()) {
      setResults([]);
      setStatus("idle");
    }
  }

  function go(href: string) {
    setOpen(false);
    setQuery("");
    setResults([]);
    setStatus("idle");
    setActive(-1);
    inputRef.current?.blur();
    router.push(href);
  }

  const openNote = (hit: SearchHit) => go(`/notes/${hit.id}`);
  const openAll = () => go(`/search?q=${encodeURIComponent(trimmed)}`);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      if (open && trimmed) setOpen(false);
      else inputRef.current?.blur();
      return;
    }
    if (e.key === "Enter" && trimmed) {
      e.preventDefault();
      const picked = open ? results[active] : undefined;
      if (picked) openNote(picked);
      else openAll();
      return;
    }
    if (!results.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const down = e.key === "ArrowDown";
      const last = results.length - 1;
      setActive((i) => (i === -1 ? (down ? 0 : last) : down ? (i === last ? 0 : i + 1) : i === 0 ? last : i - 1));
    }
  }

  const showList = open && trimmed !== "" && status !== "idle";
  const showResults = showList && results.length > 0 && status !== "error";
  const optionId = (i: number) => `${listId}-${i}`;

  return (
    <div ref={boxRef} className="relative min-w-0 flex-1 md:w-[340px] md:flex-none">
      <label className="flex h-12 items-center gap-3 rounded-full border border-line bg-card px-4 text-sm text-ink-3 shadow-card focus-within:border-accent/50">
        <SearchIcon size={18} strokeWidth={1.7} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => change(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search notes…"
          aria-label="Search notes"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showResults && active >= 0 ? optionId(active) : undefined}
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 md:text-sm [&::-webkit-search-cancel-button]:cursor-pointer"
        />
        {status === "loading" ? (
          <span
            aria-hidden="true"
            className="h-4 w-4 flex-none animate-spin rounded-full border-2 border-accent/25 border-t-accent"
          />
        ) : (
          !query && (
            <kbd className="hidden rounded-full bg-panel px-2.5 py-1 font-sans text-xs text-ink-2 md:inline">⌘ K</kbd>
          )
        )}
      </label>

      {showList && (
        <div className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-[20px] border border-line bg-card shadow-raised md:left-auto md:w-[420px]">
          {status === "error" ? (
            <p className="px-4 py-5 text-center text-sm text-ink-3">Couldn&apos;t search. Check your connection.</p>
          ) : status === "done" && results.length === 0 ? (
            <p className="px-4 py-5 text-center text-sm text-ink-3">
              No notes match &ldquo;<span className="font-medium text-ink-2">{trimmed}</span>&rdquo;
            </p>
          ) : null}

          <ul id={listId} role="listbox" aria-label="Search results" className="max-h-[420px] overflow-y-auto p-1.5">
            {showResults &&
              results.map((hit, i) => (
                <ResultRow
                  key={hit.id}
                  id={optionId(i)}
                  hit={hit}
                  now={now}
                  active={i === active}
                  onHover={() => setActive(i)}
                  onPick={() => openNote(hit)}
                />
              ))}
          </ul>

          {status === "done" && results.length > 0 && (
            <button
              type="button"
              // pointerdown keeps focus in the box until we navigate
              onPointerDown={(e) => e.preventDefault()}
              onClick={openAll}
              className="flex w-full items-center justify-between gap-3 border-t border-line px-4 py-3 text-left text-[13px] font-semibold text-accent hover:bg-panel"
            >
              <span className="truncate">See all results for &ldquo;{trimmed}&rdquo;</span>
              <kbd className="hidden flex-none rounded-md bg-panel px-1.5 py-0.5 font-sans text-[11px] font-medium text-ink-3 md:inline">
                Enter
              </kbd>
            </button>
          )}
        </div>
      )}

      {/* Screen readers: say how many results came back. */}
      <span className="sr-only" role="status" aria-live="polite">
        {showList && status === "done" ? `${results.length} ${results.length === 1 ? "result" : "results"}` : ""}
      </span>
    </div>
  );
}

function ResultRow({
  id,
  hit,
  now,
  active,
  onHover,
  onPick,
}: {
  id: string;
  hit: SearchHit;
  now: Date | null;
  active: boolean;
  onHover: () => void;
  onPick: () => void;
}) {
  const Icon = hit.kind === "drawing" ? ShapesIcon : FileIcon;
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onPointerMove={onHover}
      // pointerdown, not click: picks before the input loses focus.
      onPointerDown={(e) => {
        e.preventDefault();
        onPick();
      }}
      className={`flex cursor-pointer items-start gap-3 rounded-[14px] px-3 py-2.5 ${active ? "bg-accent/10" : ""}`}
    >
      <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-sm font-semibold text-ink">{hit.title || "Untitled"}</span>
          {now && <span className="ml-auto flex-none text-[11px] text-ink-3">{relativeTime(hit.createdAt, now)}</span>}
        </span>
        {hit.snippet ? (
          <SearchSnippet snippet={hit.snippet} className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink-3" />
        ) : (
          hit.tags.length > 0 && <span className="mt-0.5 block truncate text-[12px] text-ink-3">#{hit.tags.join(" #")}</span>
        )}
      </span>
    </li>
  );
}
