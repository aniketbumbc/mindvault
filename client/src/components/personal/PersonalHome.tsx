import type { PersonalHomeData } from "@/lib/types";
import { Breadcrumb } from "./Breadcrumb";
import { GoalsCard } from "./GoalsCard";
import { IdeasCard } from "./IdeasCard";
import { JournalCard } from "./JournalCard";
import { LearningCard } from "./LearningCard";
import { PersonalHeader } from "./PersonalHeader";

/** Personal workspace home: a 2x2 grid of widgets (one column on mobile). */
export function PersonalHome({ data }: { data: PersonalHomeData }) {
  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={["Personal", "Home"]} />
      <div className="mx-auto mt-6 max-w-[980px] md:mt-10">
        <PersonalHeader dateLabel={data.dateLabel} />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          <JournalCard journal={data.journal} />
          <GoalsCard goals={data.goals} />
          <LearningCard learning={data.learning} />
          <IdeasCard ideas={data.ideas} />
        </div>
      </div>
    </div>
  );
}
