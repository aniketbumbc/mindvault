import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

// One font for everything (headings, note text and interface). Variable font: all weights.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-app",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Manova",
  description: "A new universe for your mind. Your thoughts. Your knowledge. Your goals. One intelligent space.",
};

/**
 * Root layout: <html>, fonts, global styles, and who is signed in (AuthProvider).
 * (app)/layout.tsx adds the sidebar; (auth)/layout.tsx is the login/sign-up shell.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} antialiased`}>
      <body className="font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
