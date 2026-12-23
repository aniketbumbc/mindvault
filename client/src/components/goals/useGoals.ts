"use client";

import { useEffect, useState } from "react";
import { loadGoals, saveGoals } from "@/lib/goals-store";
import { starterGoals } from "@/lib/mock-data";
import type { Goal } from "@/lib/types";

/**
 * Goals shared by the Goals page and the Personal home card.
 * Renders the starter goals first (same on server and browser), then swaps in
 * saved goals. `loaded` is false until then: hold back anything date-based.
 */
export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>(starterGoals);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadGoals().then((saved) => {
      if (cancelled) return;
      if (saved) setGoals(saved);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save after every change, once loaded (so starter goals never overwrite saved ones).
  useEffect(() => {
    if (loaded) saveGoals(goals);
  }, [goals, loaded]);

  return { goals, setGoals, loaded };
}
