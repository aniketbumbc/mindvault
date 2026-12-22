import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { WorkspaceShell } from "@/lib/workspace-context";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Second Brain",
  description: "A complete view of your year, and a way to talk to it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} antialiased`}>
      <body className="font-sans">
        <WorkspaceShell>
          <MobileNav />
          <Sidebar />
          <main className="min-w-0 flex-1">{children}</main>
        </WorkspaceShell>
      </body>
    </html>
  );
}
