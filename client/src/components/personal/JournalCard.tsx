import { MoonIcon, PencilIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import type { JournalSummary } from "@/lib/types";
import { DashboardCard } from "./DashboardCard";

export function JournalCard({ journal }: { journal: JournalSummary }) {
  return (
    <DashboardCard
      title="Journal"
      Icon={MoonIcon}
      footer={
        <>
          <Button variant="primary">
            <PencilIcon size={15} />
            Write today&apos;s entry
          </Button>
          <span className="text-[12px] text-ink-2">Last entry: {journal.lastEntry}</span>
        </>
      }
    >
      <p className="text-[12px] text-ink-2">Today&apos;s prompt</p>
      <p className="mt-1.5 font-serif text-[20px] leading-snug text-ink italic md:text-2xl">{journal.prompt}</p>
    </DashboardCard>
  );
}
