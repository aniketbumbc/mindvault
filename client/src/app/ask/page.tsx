import type { Metadata } from "next";
import { AskChat } from "@/components/ask/AskChat";

export const metadata: Metadata = { title: "Ask · Second Brain" };

/** /ask?q=... sends that question straight away (used by Home's "Ask my notes"). */
export default async function AskPage({ searchParams }: PageProps<"/ask">) {
  const { q } = await searchParams;
  const initialQuestion = typeof q === "string" && q.trim() ? q.trim() : undefined;
  return <AskChat initialQuestion={initialQuestion} />;
}
