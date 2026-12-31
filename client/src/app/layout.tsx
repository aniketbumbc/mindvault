import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { AuthProvider } from "@/lib/auth-context";
import { BRAND_APP_BACKGROUND, BRAND_DESCRIPTION, BRAND_NAME, BRAND_TITLE, BRAND_URL } from "@/lib/brand";
import "./globals.css";

// One font for everything (headings, note text and interface). Variable font: all weights.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-app",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_URL),
  title: BRAND_TITLE,
  description: BRAND_DESCRIPTION,
  applicationName: BRAND_NAME,
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    title: BRAND_TITLE,
    description: BRAND_DESCRIPTION,
  },
  twitter: { card: "summary", title: BRAND_TITLE, description: BRAND_DESCRIPTION },
  // iPhone: "Add to Home Screen" opens full screen, named Manova (icon: app/apple-icon.png).
  appleWebApp: { capable: true, title: BRAND_NAME, statusBarStyle: "default" },
};

/** Phone status bar / installed app title bar colour (same navy as the app icon). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: BRAND_APP_BACKGROUND,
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
        <ServiceWorker />
      </body>
    </html>
  );
}
