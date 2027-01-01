import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: "Manova: your AI brain",
  description: "Notes, drawings, goals and journal in one place, and an AI that answers from them.",
};

export default function WelcomePage() {
  return <Landing />;
}
