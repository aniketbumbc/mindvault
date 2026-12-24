"use client";

import { useAuth } from "@/lib/auth-context";
import { HomeHeader } from "./HomeHeader";
import { WorkDashboard } from "./WorkDashboard";

/** Work workspace home: what's going on now. History lives in Timeline. */
export function WorkHome() {
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0] ?? "";
  return (
    <>
      <HomeHeader userName={firstName} />
      <WorkDashboard />
    </>
  );
}
