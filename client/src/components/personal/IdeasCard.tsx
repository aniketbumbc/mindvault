import { LightbulbIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import type { IdeasSummary } from "@/lib/types";
import { DashboardCard } from "./DashboardCard";

export function IdeasCard({ ideas }: { ideas: IdeasSummary }) {
  return (
    <DashboardCard
      title="Ideas inbox"
      Icon={LightbulbIcon}
      footer={
        <Button>
          <PlusIcon size={15} />
          Capture an idea
        </Button>
      }
    >
      <p className="text-xs text-ink-2">
        {ideas.total} ideas · {ideas.newest.length} newest
      </p>
      <ul className="mt-2">
        {ideas.newest.map((idea) => (
          <li key={idea.id} className="border-t border-line py-2.5 font-serif text-[17px] leading-snug text-ink">
            {idea.text}
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
