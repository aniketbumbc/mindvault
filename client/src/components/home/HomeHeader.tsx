"use client";

import { useState } from "react";
import { QuickCaptureButton } from "./QuickCaptureButton";
import { SearchBar } from "./SearchBar";

export function HomeHeader({ userName }: { userName: string }) {
  // Only rendered in the browser (AuthGuard waits for the session), so "now" is the user's local day.
  const [today] = useState(() => new Date());
  const dateLabel = today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <header className="flex flex-wrap items-end justify-between gap-5 px-4 pt-6 pb-5 md:px-10 md:pt-9 md:pb-6">
      <div>
        <h1 className="m-0 text-[32px] leading-[1.05] font-bold tracking-[-0.03em] text-ink md:text-[44px]">
          Good evening, {userName}
        </h1>
        <p className="mt-2.5 text-[15px] text-ink-3 md:text-base">
          <span className="font-semibold text-ink-2">{dateLabel}</span>
          <span aria-hidden="true"> · </span>
          A complete view of your year, and a way to talk to it.
        </p>
      </div>
      <div className="flex w-full items-center gap-3 md:w-auto">
        <SearchBar />
        <QuickCaptureButton />
      </div>
    </header>
  );
}
