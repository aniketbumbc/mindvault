import { AskNotes } from "@/components/home/AskNotes";
import { HomeHeader } from "@/components/home/HomeHeader";
import { RecentActivity } from "@/components/home/RecentActivity";
import { YearOverview } from "@/components/home/YearOverview";
import { askSuggestions, currentUser, heatmap, recentActivity, todayIndex, yearStats } from "@/lib/mock-data";

export default function HomePage() {
  return (
    <>
      <HomeHeader userName={currentUser.name} />
      <YearOverview heatmap={heatmap} todayIndex={todayIndex} stats={yearStats} />
      <RecentActivity entries={recentActivity} />
      <AskNotes suggestions={askSuggestions} />
    </>
  );
}
