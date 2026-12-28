"use client";

import { useCallback, useEffect, useState } from "react";
import { createGoal, deleteGoal, loadGoals, updateGoal, type GoalInput } from "@/lib/goals-store";
import type { Goal } from "@/lib/types";

/**
 * Goals shared by the Goals page and the Personal home card, saved on the API.
 * Starts empty; `loaded` is false until the first fetch is back.
 * Changes show at once, then the server's copy replaces them. If a save fails,
 * the goals are fetched again so the screen matches what is saved.
 */
export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    try {
      setGoals(await loadGoals());
    } catch (err) {
      console.error("Could not load goals", err);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadGoals()
      .then((saved) => !cancelled && setGoals(saved))
      .catch((err) => console.error("Could not load goals", err))
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const replace = (id: string, goal: Goal) => setGoals((gs) => gs.map((g) => (g.id === id ? goal : g)));

  async function add(input: GoalInput) {
    const now = new Date().toISOString();
    const tempId = `temp-${crypto.randomUUID()}`;
    setGoals((gs) => [...gs, { id: tempId, ...input, createdAt: now, updatedAt: now }]);
    try {
      replace(tempId, await createGoal(input));
    } catch (err) {
      console.error("Could not save goal", err);
      await reload();
    }
  }

  async function change(goal: Goal) {
    replace(goal.id, goal);
    try {
      replace(goal.id, await updateGoal(goal.id, goal));
    } catch (err) {
      console.error("Could not save goal", err);
      await reload();
    }
  }

  async function remove(goal: Goal) {
    setGoals((gs) => gs.filter((g) => g.id !== goal.id));
    try {
      await deleteGoal(goal.id);
    } catch (err) {
      console.error("Could not delete goal", err);
      await reload();
    }
  }

  return { goals, loaded, add, change, remove };
}
