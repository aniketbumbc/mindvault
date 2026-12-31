import { PageTitle } from "@/components/ui/PageTitle";

export function PersonalHeader({ dateLabel }: { dateLabel: string }) {
  return (
    <header className="mb-6 md:mb-7">
      <p className="text-[12px] text-ink-3">{dateLabel}</p>
      <PageTitle emoji="🏡" className="mt-1.5">Personal</PageTitle>
    </header>
  );
}
