"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckIcon, ChecklistIcon, PlusIcon } from "@/components/icons";
import {
  addListItem,
  clearTickedItems,
  createList as createListApi,
  deleteList as deleteListApi,
  loadLists,
  renameList as renameListApi,
  updateListItem,
} from "@/lib/lists-store";
import type { ListItem, PersonalList } from "@/lib/types";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RenameDialog } from "@/components/ui/RenameDialog";
import { DashboardCard } from "./DashboardCard";

/**
 * Everyday lists (to buy, to watch, places…): switch list, tick items, add items,
 * create and delete lists. Each change shows at once and is saved on the API;
 * if a save fails, the lists are fetched again so the screen matches what is saved.
 */
export function ListsCard() {
  const [lists, setLists] = useState<PersonalList[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState<string | undefined>();
  const [draft, setDraft] = useState("");
  const [newListName, setNewListName] = useState<string | null>(null); // null = not creating
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const itemInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadLists()
      .then((saved) => {
        if (cancelled) return;
        setLists(saved);
        setActiveId(saved[0]?.id);
      })
      .catch((err) => console.error("Could not load lists", err))
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  /** After a failed save: show what the server really has. */
  async function resync(err: unknown) {
    console.error("Could not save list change", err);
    try {
      const saved = await loadLists();
      setLists(saved);
      setActiveId((id) => (saved.some((l) => l.id === id) ? id : saved[0]?.id));
    } catch (loadErr) {
      console.error("Could not load lists", loadErr);
    }
  }

  const active = lists.find((l) => l.id === activeId);
  // Open items first, ticked ones at the bottom.
  const items = active ? [...active.items].sort((a, b) => Number(a.done) - Number(b.done)) : [];
  const doneCount = active ? active.items.filter((i) => i.done).length : 0;

  function updateList(listId: string, update: (list: PersonalList) => PersonalList) {
    setLists((ls) => ls.map((l) => (l.id === listId ? update(l) : l)));
  }

  function replaceItem(listId: string, itemId: string, item: ListItem) {
    updateList(listId, (l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? item : i)) }));
  }

  async function toggle(item: ListItem) {
    if (!active) return;
    const listId = active.id;
    const done = !item.done;
    replaceItem(listId, item.id, { ...item, done });
    try {
      replaceItem(listId, item.id, await updateListItem(listId, item.id, { done }));
    } catch (err) {
      await resync(err);
    }
  }

  async function addItem(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!active || !text) return;
    const listId = active.id;
    const tempId = `temp-${crypto.randomUUID()}`;
    updateList(listId, (l) => ({ ...l, items: [{ id: tempId, text, done: false }, ...l.items] }));
    setDraft("");
    try {
      replaceItem(listId, tempId, await addListItem(listId, text));
    } catch (err) {
      await resync(err);
    }
  }

  async function createList(e: FormEvent) {
    e.preventDefault();
    const name = newListName?.trim();
    setNewListName(null);
    if (!name) return;
    try {
      const list = await createListApi(name);
      setLists((ls) => [...ls, list]);
      setActiveId(list.id);
      requestAnimationFrame(() => itemInputRef.current?.focus()); // ready to add the first item
    } catch (err) {
      await resync(err);
    }
  }

  async function clearTicked() {
    if (!active) return;
    const listId = active.id;
    updateList(listId, (l) => ({ ...l, items: l.items.filter((i) => !i.done) }));
    try {
      await clearTickedItems(listId);
    } catch (err) {
      await resync(err);
    }
  }

  async function renameList(name: string) {
    setRenaming(false);
    if (!active) return;
    const listId = active.id;
    updateList(listId, (l) => ({ ...l, name }));
    try {
      const saved = await renameListApi(listId, name);
      updateList(listId, (l) => ({ ...l, name: saved.name }));
    } catch (err) {
      await resync(err);
    }
  }

  async function deleteList() {
    setConfirmingDelete(false);
    if (!active) return;
    const remaining = lists.filter((l) => l.id !== active.id);
    setLists(remaining);
    setActiveId(remaining[0]?.id);
    try {
      await deleteListApi(active.id);
    } catch (err) {
      await resync(err);
    }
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
                className={`inline-flex h-8 flex-none cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium whitespace-nowrap ${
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
            className="inline-flex h-8 flex-none cursor-pointer items-center gap-1 rounded-full border border-dashed border-line-2 px-3 text-[12px] font-medium whitespace-nowrap text-ink-3 hover:border-accent/45 hover:text-accent"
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
              className="h-8 w-40 rounded-full border border-accent/45 bg-card px-3 text-base text-ink outline-none placeholder:text-ink-3 md:text-[12px]"
            />
          </form>
        )}
      </div>

      {!loaded ? null : !active ? (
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
                    onClick={() => toggle(item)}
                    className={`flex h-5 w-5 flex-none cursor-pointer items-center justify-center rounded-md border ${
                      item.done ? "border-accent bg-accent text-white" : "border-line-2 bg-card hover:border-accent"
                    }`}
                  >
                    {item.done && <CheckIcon size={13} />}
                  </button>
                  <span
                    className={`font-serif text-[15px] leading-snug ${item.done ? "text-ink-3 line-through" : "text-ink"}`}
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
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setRenaming(true)}
                className="cursor-pointer font-medium text-ink-2 hover:text-ink"
              >
                Rename
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="cursor-pointer text-ink-3 hover:text-star"
              >
                Delete list
              </button>
            </div>
          </div>
        </div>
      )}

      <RenameDialog
        open={renaming && Boolean(active)}
        title="Rename list"
        label="List name"
        initialValue={active?.name ?? ""}
        maxLength={40}
        onSave={renameList}
        onCancel={() => setRenaming(false)}
      />

      <ConfirmDialog
        open={confirmingDelete && Boolean(active)}
        title={`Delete “${active?.name ?? ""}”?`}
        confirmLabel="Delete list"
        onConfirm={deleteList}
        onCancel={() => setConfirmingDelete(false)}
      >
        {active && active.items.length > 0
          ? `This list and its ${active.items.length} ${active.items.length === 1 ? "item" : "items"} will be deleted. You can't undo this.`
          : "This empty list will be deleted. You can't undo this."}
      </ConfirmDialog>
    </DashboardCard>
  );
}
