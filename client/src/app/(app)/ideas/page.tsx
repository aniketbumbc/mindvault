import type { Metadata } from "next";
import { IdeasPage } from "@/components/ideas/IdeasPage";

export const metadata: Metadata = { title: "Ideas inbox · Second Brain" };

/** /ideas?new=1 puts the cursor in the capture box (used by "Capture an idea"). */
export default async function Page({ searchParams }: PageProps<"/ideas">) {
  const { new: focus } = await searchParams;
  return <IdeasPage focusCapture={focus === "1"} />;
}
