import type { Metadata } from "next";
import { TodayNotes } from "@/components/today/TodayNotes";

export const metadata: Metadata = { title: "Today · Manova" };

export default function TodayPage() {
  return <TodayNotes />;
}
