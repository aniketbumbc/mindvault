"use client";

import { DropdownButton } from "@/components/ui/DropdownButton";
import { Switch } from "@/components/ui/Switch";

interface ActivityFiltersProps {
  winsOnly: boolean;
  onWinsOnlyChange: (value: boolean) => void;
}

/** One swipeable row on mobile (bleeds to the card edge), wraps on md+. */
export function ActivityFilters({ winsOnly, onWinsOnlyChange }: ActivityFiltersProps) {
  return (
    <div className="-mx-4 flex w-[calc(100%+2rem)] gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] *:flex-none md:mx-0 md:w-auto md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
      <DropdownButton label="All projects" />
      <DropdownButton label="All tags" />
      <Switch label="Wins only" checked={winsOnly} onChange={onWinsOnlyChange} />
      <DropdownButton label="2026" />
    </div>
  );
}
