/**
 * Static data for the UI-only phase. Each export maps to a future API call
 * to the FastAPI server, so swapping these out should not touch components.
 */
import type { PersonalHomeData, User } from "./types";

export const currentUser: User = { name: "Aniket", initial: "A" };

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
