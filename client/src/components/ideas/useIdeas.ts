"use client";

import { useEffect, useState } from "react";
import { loadIdeas, saveIdeas } from "@/lib/ideas-store";
import { starterIdeas } from "@/lib/mock-data";
import type { Idea } from "@/lib/types";

/**
 * Ideas shared by the Ideas page and the Personal home card.
 * Renders the starter ideas first (same on server and browser), then swaps in
 * saved ideas. `loaded` is false until then: hold back anything date-based.
 */
export function useIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>(starterIdeas);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadIdeas().then((saved) => {
      if (cancelled) return;
      if (saved) setIdeas(saved);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save after every change, once loaded (so starter ideas never overwrite saved ones).
  useEffect(() => {
    if (loaded) saveIdeas(ideas);
  }, [ideas, loaded]);

  return { ideas, setIdeas, loaded };
}
