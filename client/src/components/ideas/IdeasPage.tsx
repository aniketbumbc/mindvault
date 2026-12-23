"use client";

import { useMemo, useState } from "react";
import { LightbulbIcon, SearchIcon } from "@/components/icons";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { sortIdeas } from "@/lib/ideas-store";
import { tagsFrom } from "@/lib/tags";
import type { Idea, IdeaStatus } from "@/lib/types";
import { IdeaCapture } from "./IdeaCapture";
import { IdeaItem, STATUS_LABEL } from "./IdeaItem";
import { useIdeas } from "./useIdeas";

type Tab = "all" | IdeaStatus;

/** Text with its #tags taken out (they're stored as tags instead). */
function withoutTags(text: string): string {
  const cleaned = text.replace(/(^|\s)#[a-z0-9][\w-]*/gi, "$1").replace(/\s+/g, " ").trim();
  return cleaned || text;
}

/** Ideas inbox: capture, pin, sort into New / Exploring / Parked, search. */
export function IdeasPage({ focusCapture = false }: { focusCapture?: boolean }) {
  const { ideas, setIdeas, loaded } = useIdeas();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const now = useMemo(() => (loaded ? new Date() : null), [loaded]);

  const count = (s: IdeaStatus) => ideas.filter((i) => i.status === s).length;
  const tabs: { value: Tab; label: string }[] = [
    { value: "all", label: `All (${ideas.length})` },
    ...(Object.keys(STATUS_LABEL) as IdeaStatus[]).map((s) => ({ value: s, label: `${STATUS_LABEL[s]} (${count(s)})` })),
  ];

  const q = query.trim().toLowerCase().replace(/^#/, "");
  const shown = sortIdeas(ideas).filter(
    (i) =>
      (tab === "all" || i.status === tab) &&
      (!q || i.text.toLowerCase().includes(q) || i.tags.some((t) => t.includes(q))),
  );

  function add(text: string) {
    const stamp = new Date().toISOString();
    const idea: Idea = {
      id: crypto.randomUUID(),
      text: withoutTags(text),
      tags: tagsFrom(text),
      status: "new",
      createdAt: stamp,
      updatedAt: stamp,
    };
    setIdeas((list) => [idea, ...list]);
    if (tab !== "all" && tab !== "new") setTab("all"); // make sure the new idea is visible
  }

  const change = (idea: Idea) => setIdeas((list) => list.map((i) => (i.id === idea.id ? idea : i)));
  const remove = (idea: Idea) => setIdeas((list) => list.filter((i) => i.id !== idea.id));

  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={["Personal", "Ideas inbox"]} />
      <div className="mx-auto mt-6 max-w-[760px] md:mt-10">
        <header className="mb-6 md:mb-7">
          <h1 className="text-[36px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink md:text-[46px]">
            Ideas inbox
          </h1>
          <p className="mt-2 text-sm text-ink-3">Catch ideas quickly, sort them later.</p>
        </header>

        <IdeaCapture onAdd={add} autoFocus={focusCapture} />

        <div className="mt-6 mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
            <SegmentedControl options={tabs} value={tab} onChange={setTab} />
          </div>
          <label className="flex h-9 items-center gap-2 rounded-full border border-line-2 bg-card px-3.5 text-ink-3 md:w-56">
            <SearchIcon size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ideas or #tags"
              aria-label="Search ideas"
              className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 md:text-[13px]"
            />
          </label>
        </div>

        {shown.length === 0 ? (
          <div className="flex flex-col items-center rounded-[18px] border border-line bg-card px-6 py-12 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/12 text-accent">
              <LightbulbIcon size={22} />
            </span>
            <p className="mt-3 font-serif text-xl text-ink">
              {q ? "No ideas match your search." : ideas.length === 0 ? "No ideas yet." : "Nothing in this group."}
            </p>
            {!q && ideas.length === 0 && <p className="mt-1.5 text-sm text-ink-3">Type one in the box above.</p>}
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map((idea) => (
              <IdeaItem key={idea.id} idea={idea} now={now} onChange={change} onDelete={remove} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
