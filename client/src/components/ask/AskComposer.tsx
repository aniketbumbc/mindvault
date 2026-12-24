"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUpIcon } from "@/components/icons";

const MAX_HEIGHT = 200; // px; scrolls inside after this

/** Question box pinned under the chat. Grows with the text. */
export function AskComposer({ onSend, disabled }: { onSend: (question: string) => void; disabled: boolean }) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  function resize() {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const q = value.trim();
    if (!q || disabled) return;
    onSend(q);
    setValue("");
    requestAnimationFrame(resize);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-end gap-3 rounded-2xl border border-line-2 bg-card py-2.5 pr-2.5 pl-4 shadow-card focus-within:border-accent/45"
    >
      <textarea
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          resize();
        }}
        onKeyDown={onKeyDown}
        placeholder="Ask anything about your notes…"
        aria-label="Your question"
        className="max-h-[200px] min-w-0 flex-1 resize-none self-center bg-transparent py-1.5 font-serif text-[15px] leading-normal text-ink outline-none placeholder:text-ink-3 md:text-lg"
      />
      <button
        type="submit"
        aria-label="Send"
        disabled={disabled || !value.trim()}
        className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-xl bg-accent-strong text-white hover:bg-accent disabled:cursor-default disabled:opacity-40"
      >
        <ArrowUpIcon size={19} />
      </button>
    </form>
  );
}
