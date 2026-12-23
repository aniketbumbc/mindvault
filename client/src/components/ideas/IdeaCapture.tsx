"use client";

import { useState, type FormEvent } from "react";
import { LightbulbIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";

/** One-line idea capture. Enter adds it; "#word" in the text becomes a tag. */
export function IdeaCapture({ onAdd, autoFocus }: { onAdd: (text: string) => void; autoFocus?: boolean }) {
  const [text, setText] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    onAdd(value);
    setText("");
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-3 rounded-[18px] border border-line-2 bg-card py-2 pr-2 pl-4 shadow-raised focus-within:border-accent/45"
    >
      <LightbulbIcon size={18} className="text-accent" />
      <input
        autoFocus={autoFocus}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Capture an idea… #tag to tag it"
        aria-label="New idea"
        maxLength={280}
        className="min-w-0 flex-1 bg-transparent font-serif text-[18px] text-ink outline-none placeholder:text-ink-3"
      />
      <Button type="submit" variant="primary" disabled={!text.trim()} className="h-10 disabled:opacity-50">
        Add
      </Button>
    </form>
  );
}
