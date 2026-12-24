"use client";

import { useEffect, useState } from "react";
import { addDays, startOfWeek } from "@/lib/dates";
import {
  getWeekSummary,
  listNotesBetween,
  listNotesOn,
  listOpenTodos,
  listRecentlyEdited,
  type OpenTodo,
  type WeekSummary,
} from "@/lib/notes-store";
import type { Note, Workspace } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { ContinueCard } from "./ContinueCard";
import { InlineCapture } from "./InlineCapture";
import { TodayFeed } from "./TodayFeed";
import { TodosCard } from "./TodosCard";
import { WeekCalendar } from "./WeekCalendar";
import { WeekStrip } from "./WeekStrip";
import { WinsCard } from "./WinsCard";

const CONTINUE_COUNT = 3;

interface DashboardData {
  today: Date;
  todayNotes: Note[];
  /** Recently edited notes not already in Today. */
  recent: Note[];
  week: WeekSummary;
  todos: { todos: OpenTodo[]; total: number };
  wins: Note[];
}

async function loadDashboard(workspace: Workspace, today: Date): Promise<DashboardData> {
  const workspaces = [workspace];
  const weekStart = startOfWeek(today);
  const [todayNotes, recent, week, todos, wins] = await Promise.all([
    listNotesOn(workspace, today),
    listRecentlyEdited(workspaces, CONTINUE_COUNT + 10),
    getWeekSummary(workspaces, today),
    listOpenTodos(workspaces),
    listNotesBetween({ workspaces, winsOnly: true }, weekStart, addDays(weekStart, 7)),
  ]);
  const todayIds = new Set(todayNotes.map((n) => n.id));
  return {
    today,
    todayNotes,
    recent: recent.filter((n) => !todayIds.has(n.id)).slice(0, CONTINUE_COUNT),
    week,
    todos,
    wins,
  };
}

/**
 * Work home ("capture-first").
 * Top: the week calendar. Left: write a note, today's notes, continue. Right: this week, to-dos, wins.
 * One column below xl. Data comes from saved notes, loaded in the browser.
 */
export function WorkDashboard() {
  const { workspace } = useWorkspace();
  const [data, setData] = useState<DashboardData | null>(null);
  const [version, setVersion] = useState(0); // bump to reload after a change
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    let cancelled = false;
    loadDashboard(workspace, new Date()).then((d) => !cancelled && setData(d));
    return () => {
      cancelled = true;
    };
  }, [workspace, version]);

  return (
    <div className="px-4 pb-10 md:px-10">
      <div className="mb-5 md:mb-6">
        {data ? <WeekCalendar week={data.week} today={data.today} /> : <SkeletonBlock className="h-[124px]" />}
      </div>
      <div className="grid grid-cols-1 gap-4 md:gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <div className="flex min-w-0 flex-col gap-4 md:gap-5">
          {/* Always shown, even while loading, so you can start typing straight away. */}
          <InlineCapture onSaved={reload} />
          {data ? (
            <>
              <TodayFeed notes={data.todayNotes} onChanged={reload} />
              {data.recent.length > 0 && <ContinueCard notes={data.recent} now={data.today} />}
            </>
          ) : (
            <SkeletonBlock className="h-64" />
          )}
        </div>

        <aside className="flex flex-col gap-4 md:gap-5 xl:sticky xl:top-6">
          {data ? (
            <>
              <WeekStrip week={data.week} />
              {/* Remount on reload so ticked items reset to the saved state. */}
              <TodosCard key={version} todos={data.todos.todos} total={data.todos.total} />
              <WinsCard wins={data.wins} />
            </>
          ) : (
            <>
              <SkeletonBlock className="h-44" />
              <SkeletonBlock className="h-56" />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-[24px] bg-line/60 ${className}`} aria-hidden="true" />;
}
