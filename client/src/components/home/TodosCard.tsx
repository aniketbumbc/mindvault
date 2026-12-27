"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, ChecklistIcon } from "@/components/icons";
import { DashboardCard } from "@/components/personal/DashboardCard";
import { setTodoChecked, type OpenTodo } from "@/lib/notes-store";

const todoKey = (t: OpenTodo) => `${t.noteId}:${t.index}`;

/**
 * Unticked checklist items from your notes. Ticking one saves it into the note.
 * Ticked items stay (struck through) until the next visit, so a mis-tap can be undone.
 */
export function TodosCard({ todos, total }: { todos: OpenTodo[]; total: number }) {
  const [done, setDone] = useState<Set<string>>(new Set());

  async function toggle(todo: OpenTodo) {
    const key = todoKey(todo);
    const checked = !done.has(key);
    setDone((prev) => {
      const next = new Set(prev);
      if (checked) next.add(key);
      else next.delete(key);
      return next;
    });
    await setTodoChecked(todo.noteId, todo.index, checked);
  }

  const open = total - done.size;

  return (
    <DashboardCard title="To-dos" Icon={ChecklistIcon}>
      {todos.length === 0 ? (
        <>
          <p className="text-sm text-ink-3">No open to-dos.</p>
          <p className="mt-1 text-xs text-ink-3">Type “[ ] ” in a note to add a checklist item.</p>
        </>
      ) : (
        <>
          <p className="mb-1 text-xs text-ink-2">
            {open} open{total > todos.length && ` · showing ${todos.length}`}
          </p>
          {/* About 3 items tall; scrolls (bar hidden) for the rest, so the right column stays short. */}
          <ul className="max-h-[200px] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {todos.map((todo) => {
              const checked = done.has(todoKey(todo));
              return (
                <li key={todoKey(todo)} className="flex items-start gap-3 border-t border-line py-2.5 first:border-t-0">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={todo.text}
                    onClick={() => toggle(todo)}
                    className={`mt-0.5 flex h-5 w-5 flex-none cursor-pointer items-center justify-center rounded-md border ${
                      checked ? "border-accent bg-accent text-white" : "border-line-2 bg-card hover:border-accent"
                    }`}
                  >
                    {checked && <CheckIcon size={13} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-serif text-[15px] leading-snug ${
                        checked ? "text-ink-3 line-through" : "text-ink"
                      }`}
                    >
                      {todo.text}
                    </p>
                    <Link href={`/notes/${todo.noteId}`} className="text-xs text-ink-3 hover:text-accent">
                      {todo.noteTitle}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </DashboardCard>
  );
}
