"use client";

/**
 * "Install app" support (PWA.md step 7).
 * - Chrome / Edge / Android fire `beforeinstallprompt`: we keep the event and show it on request.
 * - iPhone / iPad Safari has no such event: users add the app via Share → Add to Home Screen.
 * The listeners start when this module loads (it is imported by the always-mounted ServiceWorker),
 * so the event isn't missed if it fires before the menu is opened.
 */
import { useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // we show our own "Install app" item instead of the browser's mini bar
    deferredPrompt = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    notify();
  });
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true // iOS Safari
  );
}

function isIOS(): boolean {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac, but has touch.
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

type InstallMode = "none" | "prompt" | "ios";

function snapshot(): InstallMode {
  if (installed || isStandalone()) return "none";
  if (deferredPrompt) return "prompt";
  return isIOS() ? "ios" : "none";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * How this browser can install the app:
 * "prompt" (show the browser's install dialog), "ios" (show Share → Add to Home Screen steps),
 * or "none" (already installed, or not supported).
 */
export function useInstallMode(): InstallMode {
  return useSyncExternalStore(subscribe, snapshot, () => "none");
}

/** Opens the browser's install dialog (only when useInstallMode() is "prompt"). */
export async function promptInstall(): Promise<void> {
  const event = deferredPrompt;
  if (!event) return;
  deferredPrompt = null; // an event can be used once
  notify();
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === "accepted") installed = true;
  notify();
}
