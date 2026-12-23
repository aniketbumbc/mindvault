/**
 * Static data for the UI-only phase. Each export maps to a future API call
 * to the FastAPI server, so swapping these out should not touch components.
 */
import type { ActivityEntry, HeatLevel, PersonalHomeData, User, YearStats } from "./types";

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

/* ---------- Personal workspace ---------- */

export const personalHome: PersonalHomeData = {
  dateLabel: "Tuesday 15 December",
  journal: {
    prompt: "What gave you energy today, and what drained it?",
    lastEntry: "yesterday",
  },
  goals: {
    checkInLabel: "December check-in",
    dueLabel: "Due Fri 18 Dec",
    goals: [
      { id: "g1", title: "Read 24 books", progressLabel: "21 of 24", progress: 21 / 24 },
      { id: "g2", title: "Finish the Spanish course", progressLabel: "Unit 9 of 13", progress: 9 / 13 },
      { id: "g3", title: "Ship a side project", progressLabel: "In progress", progress: 0.4 },
    ],
  },
  learning: {
    reading: { title: "A Philosophy of Software Design", page: 112, totalPages: 190 },
    learning: "Spanish, unit 9: past tenses",
  },
  ideas: {
    total: 14,
    newest: [
      { id: "i1", text: "A Friday update built from a week of notes" },
      { id: "i2", text: "A printed year-in-review, one page per quarter" },
      { id: "i3", text: "Reading list sorted by how much I underlined" },
    ],
  },
};

export const personalAskSuggestions = [
  "What gave me energy this month?",
  "Which books did I finish this year?",
  "Show my ideas about side projects",
];
