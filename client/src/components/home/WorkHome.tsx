import { currentUser } from "@/lib/mock-data";
import { HomeHeader } from "./HomeHeader";
import { WorkDashboard } from "./WorkDashboard";

/** Work workspace home: what's going on now. History lives in Timeline. */
export function WorkHome() {
  return (
    <>
      <HomeHeader userName={currentUser.name} />
      <WorkDashboard />
    </>
  );
}
