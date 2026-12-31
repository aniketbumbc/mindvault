"use client";

import { useState } from "react";
import { SectionLoader } from "@/components/layout/AppLoader";
import { PlusIcon, TargetIcon } from "@/components/icons";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { GoalForm } from "./GoalForm";
import { GoalItem } from "./GoalItem";
import { useGoals } from "./useGoals";

type Tab = "active" | "done" | "all";

export function GoalsPage() {
  const { goals, loaded, add, change, remove } = useGoals();
  const [tab, setTab] = useState<Tab>("active");
  const [creating, setCreating] = useState(false);

  // Active: oldest first (the order they were added). Done: most recently finished first.
  const active = goals.filter((g) => !g.done);
  const done = goals.filter((g) => g.done).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const shown = tab === "active" ? active : tab === "done" ? done : [...active, ...done];

  const tabs: { value: Tab; label: string }[] = [
    { value: "active", label: `Active (${active.length})` },
    { value: "done", label: `Done (${done.length})` },
    { value: "all", label: "All" },
  ];

  return (
    <div className="px-4 pt-5 pb-10 md:px-10 md:pt-7">
      <Breadcrumb items={["Personal", "Goals"]} />
      <div className="mx-auto mt-6 max-w-[760px] md:mt-10">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-7">
          <div>
            <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink md:text-[40px]">
              Goals
            </h1>
            <p className="mt-2 text-sm text-ink-3">What you&apos;re working towards. Tick a goal off when it&apos;s done.</p>
          </div>
          {!creating && (
            <Button variant="primary" onClick={() => setCreating(true)}>
              <PlusIcon size={16} />
              New goal
            </Button>
          )}
        </header>

        {/* Summary */}
        <dl className="mb-6 grid grid-cols-2 gap-3 rounded-[18px] border border-surface-line bg-surface p-4 shadow-card md:p-5">
          <Stat label="Active" value={String(active.length)} />
          <Stat label="Completed" value={String(done.length)} />
        </dl>

        {creating && (
          <section className="mb-6 rounded-[18px] border border-accent/40 bg-surface p-4 shadow-card md:p-5">
            <h2 className="mb-3 text-sm font-semibold text-ink">New goal</h2>
            <GoalForm
              submitLabel="Add goal"
              onSubmit={(title) => {
                add({ title, done: false });
                setCreating(false);
                setTab("active");
              }}
              onCancel={() => setCreating(false)}
            />
          </section>
        )}

        <div className="mb-4">
          <SegmentedControl options={tabs} value={tab} onChange={setTab} />
        </div>

        {!loaded ? (
          <SectionLoader label="Loading goals" className="py-16" />
        ) : shown.length === 0 ? (
          <div className="flex flex-col items-center rounded-[18px] border border-line bg-card px-6 py-12 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/12 text-accent">
              <TargetIcon size={22} />
            </span>
            <p className="mt-3 font-serif text-xl text-ink">
              {tab === "done" ? "No completed goals yet." : "No goals here yet."}
            </p>
            {tab !== "done" && !creating && (
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="mt-2 cursor-pointer text-sm font-medium text-accent hover:underline"
              >
                Add your first goal
              </button>
            )}
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map((goal) => (
              <GoalItem key={goal.id} goal={goal} onChange={change} onDelete={remove} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="order-2 mt-1 text-xs text-ink-3">{label}</dt>
      <dd className="font-serif text-[23px] leading-none text-ink md:text-[27px]">{value}</dd>
    </div>
  );
}
