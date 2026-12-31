import type { Metadata } from "next";
import { BinList } from "@/components/bin/BinList";

export const metadata: Metadata = { title: "Bin · Manova" };

export default function BinPage() {
  return <BinList />;
}
