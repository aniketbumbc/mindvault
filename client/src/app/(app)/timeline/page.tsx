import type { Metadata } from "next";
import { Suspense } from "react";
import { Timeline } from "@/components/timeline/Timeline";

export const metadata: Metadata = { title: "Timeline · Second Brain" };

export default function TimelinePage() {
  return (
    // Timeline renders in the browser only; this is what shows until it does.
    <Suspense fallback={<TimelineSkeleton />}>
      <Timeline />
    </Suspense>
  );
}

function TimelineSkeleton() {
  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7" aria-label="Loading timeline">
      <div className="shimmer h-4 w-32 rounded bg-line" />
      <div className="mx-auto mt-6 max-w-[860px] md:mt-10">
        <div className="shimmer h-10 w-48 rounded bg-line" />
        <div className="shimmer mt-8 h-40 rounded-[24px] bg-line/60" />
        <div className="shimmer mt-6 h-9 w-64 rounded-full bg-line/60" />
        <div className="shimmer mt-6 h-64 rounded-[24px] bg-line/60" />
      </div>
    </div>
  );
}
