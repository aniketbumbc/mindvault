import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/search/SearchResults";

export const metadata: Metadata = { title: "Search · Manova" };

/** /search?q=milk: every match. The query is read in the browser, inside <Suspense>. */
export default function SearchPage() {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchResults />
    </Suspense>
  );
}

function SearchSkeleton() {
  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7" aria-label="Loading search">
      <div className="shimmer h-4 w-32 rounded bg-line" />
      <div className="mx-auto mt-6 max-w-[800px] md:mt-10">
        <div className="shimmer h-7 w-40 rounded bg-line" />
        <div className="shimmer mt-8 h-[76px] rounded-[18px] bg-line/60" />
        <div className="shimmer mt-2.5 h-[76px] rounded-[18px] bg-line/60" />
      </div>
    </div>
  );
}
