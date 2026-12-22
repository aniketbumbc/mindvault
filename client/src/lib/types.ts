export type Workspace = "work" | "personal";

export interface User {
  name: string;
  initial: string;
}

/** 0 = nothing logged, 3 = a busy day. `null` = outside the year (padding). */
export type HeatLevel = 0 | 1 | 2 | 3 | null;

export interface YearStats {
  wins: number;
  daysLogged: number;
}

export interface ActivityEntry {
  id: string;
  date: string; // display label, e.g. "Tue, Dec 15"
  title: string;
  tags: string[];
  wins: number;
}
