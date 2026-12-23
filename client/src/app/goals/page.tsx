import type { Metadata } from "next";
import { GoalsPage } from "@/components/goals/GoalsPage";

export const metadata: Metadata = { title: "Goals · Second Brain" };

export default function Page() {
  return <GoalsPage />;
}
