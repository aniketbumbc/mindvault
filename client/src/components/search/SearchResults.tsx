"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { FileIcon, SearchIcon, ShapesIcon } from "@/components/icons";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { PageTitle } from "@/components/ui/PageTitle";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { relativeTime } from "@/lib/dates";
import { searchNotes, type SearchHit } from "@/lib/notes-store";
import { useWorkspace } from "@/lib/workspace-context";
import { SearchSnippet } from "./SearchSnippet";

const PAGE_LIMIT = 50;
const WORKSPACE_LABEL = { work: "Work", personal: "Personal" } as const;

type Scope = "space" | "both";

/** Every match for ?q= (up to 50), in the active space or both. Reads the query in the browser. */
export function SearchResults() {
  const q = (useSearchParams().get("q") ?? "").trim();
  const { workspace } = useWorkspace();
  const [scope, setScope] = useState<Scope>("space");
  // The query/scope the results belong to, so stale results never show under a new query.
  const [loaded, setLoaded] = useState<{ key: string; hits: SearchHit[]; now: Date } | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const key = `${q}|${scope}|${workspace}`;

  useEffect(() => {
    if (!q) return;
    const controller = new AbortController();
    searchNotes(q, {
      workspace: scope === "space" ? workspace : undefined,
      limit: PAGE_LIMIT,
      signal: controller.signal,
    }).then(
      (hits) => setLoaded({ key, hits, now: new Date() }),
      () => !controller.signal.aborted && setFailedKey(key),
    );
    return () => controller.abort();
  }, [q, scope, workspace, key]);

  const hits = loaded?.key === key ? loaded.hits : null;
  const failed = failedKey === key && !hits;

  const scopes: { value: Scope; label: string }[] = [
    { value: "space", label: WORKSPACE_LABEL[workspace] },
    { value: "both", label: "Both" },
  ];

  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={[WORKSPACE_LABEL[workspace], "Search"]} />
      <div className="mx-auto mt-6 max-w-[800px] md:mt-10">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-7">
          <div className="min-w-0">
            <PageTitle emoji="🔍">Search</PageTitle>
            {q && (
              <p className="mt-1.5 truncate text-sm text-ink-3" aria-live="polite">
                {hits
                  ? `${hits.length === PAGE_LIMIT ? `${PAGE_LIMIT}+` : hits.length} ${hits.length === 1 ? "result" : "results"} for `
                  : "Searching for "}
                <span className="font-medium text-ink-2">&ldquo;{q}&rdquo;</span>
              </p>
            )}
          </div>
          {q && <SegmentedControl options={scopes} value={scope} onChange={setScope} />}
        </header>

        {!q ? (
          <Message>
            <SearchIcon size={22} className="mx-auto mb-2 text-ink-3" />
            Type in the search box to find notes by title, tag or text.
          </Message>
        ) : failed ? (
          <Message>Couldn&apos;t search. Check your connection and try again.</Message>
        ) : !hits ? (
          <ResultsSkeleton />
        ) : hits.length === 0 ? (
          <Message>
            <SearchIcon size={22} className="mx-auto mb-2 text-ink-3" />
            No notes match &ldquo;{q}&rdquo;
            {scope === "space" && (
              <>
                {" "}in {WORKSPACE_LABEL[workspace]}.{" "}
                <button
                  type="button"
                  onClick={() => setScope("both")}
                  className="font-semibold text-accent hover:underline"
                >
                  Search both spaces
                </button>
              </>
            )}
          </Message>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {hits.map((hit) => (
              <ResultItem key={hit.id} hit={hit} now={loaded!.now} showSpace={scope === "both"} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ResultItem({ hit, now, showSpace }: { hit: SearchHit; now: Date; showSpace: boolean }) {
  const Icon = hit.kind === "drawing" ? ShapesIcon : FileIcon;
  return (
    <li>
      <Link
        href={`/notes/${hit.id}`}
        className="flex items-start gap-3 rounded-[18px] border border-surface-line bg-surface p-3 shadow-card transition-shadow hover:shadow-raised md:p-4"
      >
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
          <Icon size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="truncate text-sm font-semibold text-ink">{hit.title || "Untitled"}</span>
            {showSpace && (
              <span className="flex-none rounded-full bg-panel px-2 py-0.5 text-[10px] font-semibold text-ink-2">
                {WORKSPACE_LABEL[hit.workspace]}
              </span>
            )}
            <span className="ml-auto flex-none text-xs text-ink-3">{relativeTime(hit.createdAt, now)}</span>
          </span>
          {hit.snippet ? (
            <SearchSnippet snippet={hit.snippet} className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-3" />
          ) : (
            hit.tags.length > 0 && <span className="mt-1 block truncate text-xs text-ink-3">#{hit.tags.join(" #")}</span>
          )}
        </span>
      </Link>
    </li>
  );
}

function ResultsSkeleton() {
  return (
    <ul className="flex flex-col gap-2.5" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className="shimmer h-[76px] rounded-[18px] bg-line/60" />
      ))}
    </ul>
  );
}

function Message({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[24px] border border-dashed border-line-2 bg-card/60 px-5 py-8 text-center text-sm text-ink-3">
      {children}
    </div>
  );
}
