/**
 * Static data for the UI-only phase. Each export maps to a future API call
 * to the FastAPI server, so swapping these out should not touch components.
 */
import type { PersonalHomeData } from "./types";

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
  },
};

export const personalAskSuggestions = [
  "What gave me energy this month?",
  "Which books did I finish this year?",
  "Show my ideas about side projects",
];
