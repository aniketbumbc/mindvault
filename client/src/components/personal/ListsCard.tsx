"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckIcon, ChecklistIcon, PlusIcon } from "@/components/icons";
import { loadLists, saveLists } from "@/lib/lists-store";
import type { PersonalList } from "@/lib/types";
import { DashboardCard } from "./DashboardCard";

/**
 * Everyday lists (to buy, to watch, places…): switch list, tick items, add items,
 * create and delete lists. Saved in this browser for now (see lists-store.ts).
 */
export function ListsCard({ lists: starterLists }: { lists: PersonalList[] }) {
  // Starts with the starter lists (same on server and browser), then swaps in saved ones.
  const [lists, setLists] = useState(starterLists);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState(starterLists[0]?.id);
  const [draft, setDraft] = useState("");
  const [newListName, setNewListName] = useState<string | null>(null); // null = not creating
  const itemInputRef = useRef<HTMLInputElement>(null);

  // Step 2: load saved lists once…
  useEffect(() => {
    let cancelled = false;
    loadLists().then((saved) => {
      if (cancelled) return;
      if (saved) {
        setLists(saved);
        setActiveId(saved[0]?.id);
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // …and save after every change (not before loading, or the starter lists would overwrite them).
  useEffect(() => {
    if (loaded) saveLists(lists);
  }, [lists, loaded]);

  const active = lists.find((l) => l.id === activeId);
  // Open items first, ticked ones at the bottom.
  const items = active ? [...active.items].sort((a, b) => Number(a.done) - Number(b.done)) : [];
  const doneCount = active ? active.items.filter((i) => i.done).length : 0;

  function updateActive(update: (list: PersonalList) => PersonalList) {
    setLists((ls) => ls.map((l) => (l.id === activeId ? update(l) : l)));
  }

  function toggle(itemId: string) {
    updateActive((l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) }));
  }

  function addItem(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    updateActive((l) => ({ ...l, items: [{ id: crypto.randomUUID(), text, done: false }, ...l.items] }));
    setDraft("");
  }

  // Step 3: create a list.
  function createList(e: FormEvent) {
    e.preventDefault();
    const name = newListName?.trim();
    if (!name) {
      setNewListName(null);
      return;
    }
    const list: PersonalList = { id: crypto.randomUUID(), name, items: [] };
    setLists((ls) => [...ls, list]);
    setActiveId(list.id);
    setNewListName(null);
    requestAnimationFrame(() => itemInputRef.current?.focus()); // ready to add the first item
  }

  // Step 4: tidy up.
  function clearTicked() {
    updateActive((l) => ({ ...l, items: l.items.filter((i) => !i.done) }));
  }

  function deleteList() {
    if (!active || !window.confirm(`Delete the list “${active.name}” and its ${active.items.length} items?`)) return;
    const remaining = lists.filter((l) => l.id !== active.id);
    setLists(remaining);
    setActiveId(remaining[0]?.id);
  }

  return (
    <DashboardCard title="Lists" Icon={ChecklistIcon}>
      {/* List switcher + "New list": swipes sideways if it doesn't fit */}
      <div className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        <div role="tablist" aria-label="Lists" className="flex gap-1.5">
          {lists.map((list) => {
            const selected = list.id === activeId;
            const open = list.items.filter((i) => !i.done).length;
            return (
              <button
                key={list.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(list.id)}
                className={`inline-flex h-8 flex-none cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium whitespace-nowrap ${
                  selected ? "border-accent/40 bg-accent/10 text-accent" : "border-line-2 bg-card text-ink-2 hover:bg-panel"
                }`}
              >
                {list.name}
                <span className={selected ? "text-accent/70" : "text-ink-3"}>{open}</span>
              </button>
            );
          })}
        </div>

        {newListName === null ? (
          <button
            type="button"
            onClick={() => setNewListName("")}
            className="inline-flex h-8 flex-none cursor-pointer items-center gap-1 rounded-full border border-dashed border-line-2 px-3 text-[13px] font-medium whitespace-nowrap text-ink-3 hover:border-accent/45 hover:text-accent"
          >
            <PlusIcon size={13} />
            New list
          </button>
        ) : (
          <form onSubmit={createList} className="flex-none">
            <input
              autoFocus
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setNewListName(null)}
              onBlur={() => !newListName.trim() && setNewListName(null)}
              placeholder="List name"
              aria-label="New list name"
              maxLength={40}
              className="h-8 w-40 rounded-full border border-accent/45 bg-card px-3 text-base text-ink outline-none placeholder:text-ink-3 md:text-[13px]"
            />
          </form>
        )}
      </div>

      {!active ? (
        <p className="py-3 text-sm text-ink-3">No lists yet. Create one with “New list”.</p>
      ) : (
        <div role="tabpanel" aria-label={active.name} className="flex flex-1 flex-col">
          <form onSubmit={addItem} className="mb-1 flex items-center gap-2.5 border-b border-line pb-2.5">
            <PlusIcon size={15} className="text-ink-3" />
            <input
              ref={itemInputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Add to “${active.name}”`}
              aria-label={`Add an item to ${active.name}`}
              className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 md:text-sm"
            />
          </form>

          {items.length === 0 ? (
            <p className="py-3 text-sm text-ink-3">Nothing here yet.</p>
          ) : (
            <ul>
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 border-b border-line py-2 last:border-b-0">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.done}
                    aria-label={item.text}
                    onClick={() => toggle(item.id)}
                    className={`flex h-5 w-5 flex-none cursor-pointer items-center justify-center rounded-md border ${
                      item.done ? "border-accent bg-accent text-white" : "border-line-2 bg-card hover:border-accent"
                    }`}
                  >
                    {item.done && <CheckIcon size={13} />}
                  </button>
                  <span
                    className={`font-serif text-[17px] leading-snug ${item.done ? "text-ink-3 line-through" : "text-ink"}`}
                  >
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs">
            {doneCount > 0 ? (
              <button type="button" onClick={clearTicked} className="cursor-pointer font-medium text-ink-2 hover:text-ink">
                Clear ticked ({doneCount})
              </button>
            ) : (
              <span />
            )}
            <button type="button" onClick={deleteList} className="cursor-pointer text-ink-3 hover:text-personal">
              Delete list
            </button>
          </div>
        </div>
      )}
    </DashboardCard>
  );
}
