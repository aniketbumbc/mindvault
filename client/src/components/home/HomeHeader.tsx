"use client";

import { useEffect, useState } from "react";
import { greetingFor } from "@/lib/dates";
import { QuickCaptureButton } from "./QuickCaptureButton";
import { SearchBar } from "./SearchBar";

export function HomeHeader({ userName }: { userName: string }) {
  // Only rendered in the browser (AuthGuard waits for the session), so "now" is the user's local time.
  const [now, setNow] = useState(() => new Date());

  // Recheck every minute, so an open tab moves from 🌤️ to 🌇 (and the date past midnight).
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const greeting = greetingFor(now);
  const dateLabel = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <header className="flex flex-wrap items-end justify-between gap-5 px-4 pt-6 pb-5 md:px-10 md:pt-9 md:pb-6 lg:pt-6">
      <div>
        <h1
          aria-label={`${greeting.label}, ${userName}`}
          className="m-0 text-[29px] leading-[1.05] font-bold tracking-[-0.03em] text-ink md:text-[38px]"
        >
          <span aria-hidden="true">
            {greeting.emoji} {userName}
          </span>
        </h1>
        <p className="mt-2.5 text-[14px] text-ink-3 md:text-base">
          <span className="font-semibold text-ink-2">{dateLabel}</span>
          <span aria-hidden="true"> · </span>
          A complete view of your year, and a way to talk to it.
        </p>
      </div>
      {/* Desktop has these in the TopBar. */}
      <div className="flex w-full items-center gap-3 md:w-auto lg:hidden">
        <SearchBar />
        <QuickCaptureButton />
      </div>
    </header>
  );
}
