"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

/** "Ask anything…" on the landing page. Visitors have no notes yet, so asking opens sign-up. */
export function AskBar() {
  const router = useRouter();

  function submit(e: FormEvent) {
    e.preventDefault();
    router.push("/signup");
  }

  return (
    <form
      onSubmit={submit}
      className="flex h-16 w-full max-w-[560px] items-center gap-3 rounded-[18px] border border-[#dedbf0] bg-white pr-2 pl-5 shadow-[0_12px_32px_-16px_rgba(40,30,120,0.25)] focus-within:border-[#6240e6]/50"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#6f6c8f" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <label htmlFor="landing-ask" className="sr-only">
        Ask anything
      </label>
      <input
        id="landing-ask"
        type="text"
        placeholder='Ask anything… e.g. "Summarize my week"'
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-base text-[#0d0a2c] outline-none placeholder:text-[#6f6c8f]"
      />
      <button
        type="submit"
        aria-label="Get started with this question"
        className="flex h-12 w-12 flex-none cursor-pointer items-center justify-center rounded-[14px] bg-gradient-to-br from-[#3558d4] to-[#6240e6] text-white"
      >
        <ArrowIcon size={20} />
      </button>
    </form>
  );
}

export function ArrowIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
