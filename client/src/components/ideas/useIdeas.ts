"use client";

import { useCallback, useEffect, useState } from "react";
import { createIdea, deleteIdea, loadIdeas, updateIdea, type IdeaInput } from "@/lib/ideas-store";
import type { Idea } from "@/lib/types";

/**
 * Ideas shared by the Ideas page and the Personal home card, saved on the API.
 * Starts empty; `loaded` is false until the first fetch is back.
 * Changes show at once, then the server's copy replaces them. If a save fails,
 * the ideas are fetched again so the screen matches what is saved.
 */
export function useIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    try {
      setIdeas(await loadIdeas());
    } catch (err) {
      console.error("Could not load ideas", err);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadIdeas()
      .then((saved) => !cancelled && setIdeas(saved))
      .catch((err) => console.error("Could not load ideas", err))
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const replace = (id: string, idea: Idea) => setIdeas((list) => list.map((i) => (i.id === id ? idea : i)));

  async function add(input: IdeaInput) {
    const now = new Date().toISOString();
    const tempId = `temp-${crypto.randomUUID()}`;
    setIdeas((list) => [{ id: tempId, ...input, createdAt: now, updatedAt: now }, ...list]);
    try {
      replace(tempId, await createIdea(input));
    } catch (err) {
      console.error("Could not save idea", err);
      await reload();
    }
  }

  async function change(idea: Idea) {
    replace(idea.id, idea);
    try {
      replace(idea.id, await updateIdea(idea.id, idea));
    } catch (err) {
      console.error("Could not save idea", err);
      await reload();
    }
  }

  async function remove(idea: Idea) {
    setIdeas((list) => list.filter((i) => i.id !== idea.id));
    try {
      await deleteIdea(idea.id);
    } catch (err) {
      console.error("Could not delete idea", err);
      await reload();
    }
  }

  return { ideas, loaded, add, change, remove };
}
