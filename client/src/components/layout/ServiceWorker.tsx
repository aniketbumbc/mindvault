"use client";

import { useEffect } from "react";
// Loaded here (always mounted) so its install-prompt listeners start early.
import "@/lib/install-prompt";

/**
 * Registers public/sw.js so the app can be installed and shows an offline page (see PWA.md).
 * Production only: in development a service worker would get in the way of hot reload.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((err) => console.error("Service worker registration failed", err));
  }, []);

  return null;
}
