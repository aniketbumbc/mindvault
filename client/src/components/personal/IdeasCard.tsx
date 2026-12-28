"use client";

import Link from "next/link";
import { LightbulbIcon, PinIcon, PlusIcon } from "@/components/icons";
import { SectionLoader } from "@/components/layout/AppLoader";
import { useIdeas } from "@/components/ideas/useIdeas";
import { ButtonLink } from "@/components/ui/Button";
import { sortIdeas } from "@/lib/ideas-store";
import { DashboardCard } from "./DashboardCard";

const SHOWN = 3;

/** Pinned and newest ideas, linking to the Ideas page. */
export function IdeasCard() {
  const { ideas, loaded } = useIdeas();
  const top = sortIdeas(ideas.filter((i) => i.status !== "parked")).slice(0, SHOWN);

  return (
    <DashboardCard
      title="Ideas inbox"
      Icon={LightbulbIcon}
      footer={
        <>
          <ButtonLink href="/ideas?new=1">
            <PlusIcon size={15} />
            Capture an idea
          </ButtonLink>
          <Link href="/ideas" className="text-[12px] font-medium text-accent hover:underline">
            All ideas
          </Link>
        </>
      }
    >
      <p className="text-xs text-ink-2">
        {loaded ? (
          <>
            {ideas.length} {ideas.length === 1 ? "idea" : "ideas"}
            {top.length > 0 && ` · ${top.length} latest`}
          </>
        ) : (
          "\u00a0"
        )}
      </p>
      {!loaded ? (
        <SectionLoader label="Loading ideas" />
      ) : top.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">No ideas yet.</p>
      ) : (
        <ul className="mt-2">
          {top.map((idea) => (
            <li
              key={idea.id}
              className="flex items-start gap-2 border-t border-line py-2.5 font-serif text-[15px] leading-snug text-ink"
            >
              <span className="min-w-0 flex-1">{idea.text}</span>
              {idea.pinned && <PinIcon size={14} className="mt-1 text-accent" fill="currentColor" />}
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
