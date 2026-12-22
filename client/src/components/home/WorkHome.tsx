import { askSuggestions, currentUser, heatmap, recentActivity, todayIndex, yearStats } from "@/lib/mock-data";
import { AskNotes } from "./AskNotes";
import { HomeHeader } from "./HomeHeader";
import { RecentActivity } from "./RecentActivity";
import { YearOverview } from "./YearOverview";

/** Work workspace home. */
export function WorkHome() {
  return (
    <>
      <HomeHeader userName={currentUser.name} />
      <YearOverview heatmap={heatmap} todayIndex={todayIndex} stats={yearStats} />
      <RecentActivity entries={recentActivity} />
      <AskNotes suggestions={askSuggestions} />
    </>
  );
}
