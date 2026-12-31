/** Small date helpers. All work in the user's local time; weeks start on Monday. */

const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-12-23": stable key for a calendar day. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Monday of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  return addDays(startOfDay(d), -((d.getDay() + 6) % 7));
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

export function isSameDay(a: Date, b: Date): boolean {
  return dayKey(a) === dayKey(b);
}

/** "Today", "Yesterday", "Monday 21 December" (+ year when not this year). */
export function dayHeading(d: Date, today: Date): string {
  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, addDays(today, -1))) return "Yesterday";
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(d.getFullYear() !== today.getFullYear() && { year: "numeric" }),
  });
}

/** "15 – 21 Dec 2026" */
export function weekLabel(weekStart: Date): string {
  const end = addDays(weekStart, 6);
  const sameMonth = weekStart.getMonth() === end.getMonth();
  const startText = weekStart.toLocaleDateString("en-GB", sameMonth ? { day: "numeric" } : { day: "numeric", month: "short" });
  const endText = end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `${startText} – ${endText}`;
}

/** "December 2026" */
export function monthLabel(d: Date): string {
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

export function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** "just now", "5 min ago", "3 h ago", "Yesterday", "4 days ago", else "12 Nov". */
export function relativeTime(iso: string, now: Date): string {
  const then = new Date(iso);
  const minutes = Math.floor((now.getTime() - then.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (isSameDay(then, now)) return `${Math.floor(minutes / 60)} h ago`;
  if (isSameDay(then, addDays(now, -1))) return "Yesterday";
  const days = Math.round((startOfDay(now).getTime() - startOfDay(then).getTime()) / 86_400_000);
  if (days < 7) return `${days} days ago`;
  return then.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Due-date wording for a "YYYY-MM-DD" key: "Due 31 Dec · 8 days left", "Due today", "Overdue by 3 days". */
export function dueLabel(dueKey: string, today: Date): { text: string; tone: "normal" | "soon" | "overdue" } {
  const due = parseDayKey(dueKey);
  const days = Math.round((due.getTime() - startOfDay(today).getTime()) / 86_400_000);
  const date = due.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(due.getFullYear() !== today.getFullYear() && { year: "numeric" }),
  });
  if (days < 0) return { text: `Overdue by ${-days} ${days === -1 ? "day" : "days"}`, tone: "overdue" };
  if (days === 0) return { text: "Due today", tone: "soon" };
  return { text: `Due ${date} · ${days} ${days === 1 ? "day" : "days"} left`, tone: days <= 7 ? "soon" : "normal" };
}

/** The browser's IANA timezone (e.g. "Europe/London"), sent as `?tz=` to the stats endpoints. */
export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export interface Greeting {
  emoji: string;
  /** The words, for screen readers. */
  label: string;
}

/** ☀️ morning (5–11), 🌤️ afternoon (12–16), 🌇 evening (17–21), 🌙 night (22–4), by local time. */
export function greetingFor(date: Date): Greeting {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return { emoji: "☀️", label: "Good morning" };
  if (hour >= 12 && hour < 17) return { emoji: "🌤️", label: "Good afternoon" };
  if (hour >= 17 && hour < 22) return { emoji: "🌇", label: "Good evening" };
  return { emoji: "🌙", label: "Good night" };
}
