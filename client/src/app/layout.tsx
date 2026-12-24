import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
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

/**
 * Root layout: <html>, fonts and global styles only.
 * (app)/layout.tsx adds the sidebar; (auth)/layout.tsx is the login/sign-up shell.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
