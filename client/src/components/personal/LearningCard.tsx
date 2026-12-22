import { BookIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import type { LearningSummary } from "@/lib/types";
import { DashboardCard } from "./DashboardCard";

export function LearningCard({ learning }: { learning: LearningSummary }) {
  const { reading } = learning;

  return (
    <DashboardCard
      title="Learning and reading"
      Icon={BookIcon}
      footer={
        <Button>
          <PlusIcon size={15} />
          Log something
        </Button>
      }
    >
      {reading && (
        <div className="flex gap-4 border-b border-line pb-4">
          {/* Cover placeholder until real cover images exist */}
          <div className="h-[76px] w-[54px] flex-none rounded-[4px] border border-accent/25 bg-accent/12" />
          <div className="min-w-0">
            <p className="text-xs text-ink-2">Reading now</p>
            <p className="mt-0.5 font-serif text-[19px] leading-snug text-ink">{reading.title}</p>
            <p className="mt-1.5 text-xs text-ink-2">
              Page {reading.page} of {reading.totalPages}
            </p>
          </div>
        </div>
      )}
      {learning.learning && (
        <div className="pt-3.5">
          <p className="text-xs text-ink-2">Learning</p>
          <p className="mt-0.5 font-serif text-[19px] leading-snug text-ink">{learning.learning}</p>
        </div>
      )}
    </DashboardCard>
  );
}
