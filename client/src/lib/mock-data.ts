/**
 * Static data for the UI-only phase. Each export maps to a future API call
 * to the FastAPI server, so swapping these out should not touch components.
 */
import type { Goal, PersonalHomeData, User } from "./types";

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
  },
  lists: [
    {
      id: "buy",
      name: "To buy",
      items: [
        { id: "b1", text: "Notebook refills", done: false },
        { id: "b2", text: "Coffee beans", done: false },
        { id: "b3", text: "Birthday gift for Mum", done: false },
        { id: "b4", text: "Running socks", done: true },
      ],
    },
    {
      id: "watch",
      name: "To watch",
      items: [
        { id: "w1", text: "The Bear, season 3", done: false },
        { id: "w2", text: "Perfect Days", done: false },
        { id: "w3", text: "Chef's Table: Pizza", done: true },
      ],
    },
    {
      id: "places",
      name: "Places to visit",
      items: [
        { id: "p1", text: "Lisbon in spring", done: false },
        { id: "p2", text: "The new bakery on Main St", done: false },
      ],
    },
  ],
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

/** Starter goals, shown until the user saves their own. */
const STARTER_DATE = "2026-01-01T09:00:00.000Z";
export const starterGoals: Goal[] = [
  { id: "g1", title: "Read 24 books", current: 21, target: 24, unit: "books", dueDate: "2026-12-31", createdAt: STARTER_DATE, updatedAt: STARTER_DATE },
  { id: "g2", title: "Finish the Spanish course", current: 9, target: 13, unit: "units", createdAt: STARTER_DATE, updatedAt: STARTER_DATE },
  { id: "g3", title: "Ship a side project", current: 40, target: 100, unit: "%", dueDate: "2027-03-31", createdAt: STARTER_DATE, updatedAt: STARTER_DATE },
  { id: "g4", title: "Run 500 km", current: 380, target: 500, unit: "km", dueDate: "2026-12-31", createdAt: STARTER_DATE, updatedAt: STARTER_DATE },
];
