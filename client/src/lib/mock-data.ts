/**
 * Static data for the UI-only phase. Each export maps to a future API call
 * to the FastAPI server, so swapping these out should not touch components.
 */
import type { ActivityEntry, HeatLevel, User, YearStats } from "./types";

export const currentUser: User = { name: "Aniket", initial: "A" };

export const yearStats: YearStats = { wins: 38, daysLogged: 214 };

// 51 weeks x 5 weekdays, column by column. "." = padding outside the year.
const HEATMAP_SEED =
  "...223222122311132033221020110223222221333211103232330132320231113311100000031221312121133131232131131101212223223113311331332210312132113012321310120122123322210032000000000030223130233323322332332222212333232231302212223101211322312123332211233202323...";

export const heatmap: HeatLevel[] = [...HEATMAP_SEED].map((c) =>
  c === "." ? null : (Number(c) as HeatLevel),
);

/** Index of today's cell in `heatmap` (the last logged day). */
export const todayIndex = HEATMAP_SEED.lastIndexOf("3");

export const recentActivity: ActivityEntry[] = [
  { id: "1", date: "Tue, Dec 15", title: "Shipped the tier comparison page to staging.", tags: ["pricing-v2", "onboarding"], wins: 1 },
  { id: "2", date: "Mon, Dec 14", title: "Reviewed the onboarding checklist PR.", tags: ["onboarding", "pricing-v2"], wins: 0 },
  { id: "3", date: "Fri, Dec 11", title: "Closed out billing-api rate limits.", tags: ["billing-api"], wins: 2 },
  { id: "4", date: "Thu, Dec 10", title: "Customer calls on the plan picker.", tags: ["pricing-v2"], wins: 0 },
  { id: "5", date: "Tue, Dec 8", title: "Design sync on empty states.", tags: ["design-system", "onboarding"], wins: 1 },
  { id: "6", date: "Mon, Dec 7", title: "Planned the December push.", tags: ["pricing-v2"], wins: 0 },
  { id: "7", date: "Fri, Dec 4", title: "Demoed the checklist to support.", tags: ["onboarding"], wins: 1 },
];

export const askSuggestions = [
  "What did I ship for #pricing-v2 this quarter?",
  "What did we decide about pricing?",
  "Summarise my week",
];
