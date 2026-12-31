import type { MetadataRoute } from "next";
import { BRAND_APP_BACKGROUND, BRAND_DESCRIPTION, BRAND_NAME, BRAND_TITLE } from "@/lib/brand";

/**
 * Web app manifest (served at /manifest.webmanifest, linked by Next.js automatically).
 * Lets phones and desktops install Manova as an app. See PWA.md.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: BRAND_TITLE, // "Manova: your AI brain"
    short_name: BRAND_NAME, // under the home-screen icon
    description: BRAND_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone", // full screen, no browser bar
    background_color: BRAND_APP_BACKGROUND,
    theme_color: BRAND_APP_BACKGROUND,
    categories: ["productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
