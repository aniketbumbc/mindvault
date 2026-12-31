# Making Manova a PWA (installable app)

A PWA lets people install manovabrain.com to their phone's home screen. It gets its own icon and opens
full screen, without the browser bar. It is the same website: no app store, no second codebase, and
login works as it does now.

Status: **steps 1–7 built; step 8 (deploy and test on devices) to do.**

Based on the Next.js guide bundled with this version: `client/node_modules/next/dist/docs/app/guides/progressive-web-apps.md`.

## What we already have

| Item | Where | Notes |
|---|---|---|
| HTTPS | Caddy on the VPS | Installing a PWA requires HTTPS |
| Logo, 512×512 | `client/public/brand/manova-mark.png` | Source for every icon size |
| Favicon, 512×512 | `client/src/app/icon.png` | |
| iPhone icon, 180×180 | `client/src/app/apple-icon.png` | iOS uses this for the home screen |
| Mobile layout | the whole app | Already responsive |

App icon / splash navy: `#080226` (`BRAND_APP_BACKGROUND` in `client/src/lib/brand.ts`). Brand colours (`client/src/app/globals.css`): navy `#070527` / `#120c45`, cyan `#1fe0f5`, blue `#4b8dff`, violet `#7b5cff`.

## Steps

### 1. App icons

Make these from `manova-mark.png` and put them in `client/public/icons/`:

| File | Size | Purpose |
|---|---|---|
| `icon-192.png` | 192×192 | Android home screen |
| `icon-512.png` | 512×512 | Splash screen, install dialog |
| `icon-maskable-512.png` | 512×512 | Android adaptive icon: the logo at 80%, padded with the icon's navy `#080226`, so Android can crop it to a circle or squircle |

Check the maskable icon at https://maskable.app.

### 2. Manifest: `client/src/app/manifest.ts`

Next.js serves this file at `/manifest.webmanifest` and links it automatically.

```ts
import type { MetadataRoute } from "next";
import { BRAND_DESCRIPTION, BRAND_NAME } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,               // "Manova"
    short_name: BRAND_NAME,
    description: BRAND_DESCRIPTION, // "your AI brain"
    start_url: "/",
    scope: "/",
    display: "standalone",          // full screen, no browser bar
    background_color: "#080226",    // splash screen background (= the icon's navy)
    theme_color: "#080226",         // status bar / title bar
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
```

### 3. Theme colour and iPhone settings: `client/src/app/layout.tsx`

- Export a `viewport` with `themeColor` (the colour of the phone's status bar).
- Add `appleWebApp` to `metadata`: `{ capable: true, title: "Manova", statusBarStyle: "default" }`.
  This makes iOS open the app full screen from the home screen.
- `apple-icon.png` already exists, so iOS gets its icon.

### 4. Service worker: `client/public/sw.js`

Keep it small at first:

- `install` / `activate`: take control straight away (`skipWaiting`, `clients.claim`).
- `fetch`, only for page navigations: when the network fails, show a cached `offline.html`
  ("You're offline. Manova needs a connection.") instead of the browser's error page.
- **Never cache API calls** (`api.manovabrain.com`) or logged-in pages. Notes must always be fresh,
  and cached private data could leak to the next user of the device.

Add `client/public/offline.html`: a plain page with the logo and the offline message.

### 5. Register the service worker

Add a tiny client component (e.g. `client/src/components/layout/ServiceWorker.tsx`) and render it in
`app/layout.tsx`. In production it runs `navigator.serviceWorker.register("/sw.js")` once.
Skip registering in development, so cached files don't get in the way while coding.

### 6. Headers for `sw.js`: `client/next.config.ts`

Add `headers()`:

| Path | Header | Why |
|---|---|---|
| `/sw.js` | `Content-Type: application/javascript; charset=utf-8` | Served as JavaScript |
| `/sw.js` | `Cache-Control: no-cache, no-store, must-revalidate` | Phones always get the newest version |
| `/sw.js` | `Content-Security-Policy: default-src 'self'; script-src 'self'` | Service worker loads only our own scripts |
| all | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` | General hardening |

### 7. Install button (optional)

Built as an **"Install app"** item in the account menu (bottom of the sidebar; also in the mobile drawer).
Logic in `client/src/lib/install-prompt.ts`.

- **Android / desktop Chrome:** listen for `beforeinstallprompt`, keep the event, and show an
  "Install app" button (sidebar or profile menu) that calls `prompt()`.
- **iPhone (Safari):** that event doesn't exist there. Show a hint instead: "Tap Share, then Add to Home Screen".
- Hide the button when the app is already installed, i.e. when
  `window.matchMedia("(display-mode: standalone)").matches` is true.

### 8. Deploy and test

1. Push to `main`; the GitHub Action deploys to the VPS.
2. **Desktop Chrome:** open https://manovabrain.com, then DevTools → Application:
   - Manifest: no errors, icons shown.
   - Service workers: `sw.js` is "activated and running".
   - Lighthouse → "PWA" / installability check.
3. **Android:** Chrome → menu → "Install app". Opens full screen with the Manova icon.
4. **iPhone:** Safari → Share → "Add to Home Screen". Opens full screen.
5. Turn on airplane mode and open the app: the offline page shows.

## Checklist

- [x] 1. Icons in `client/public/icons/`
- [x] 2. `app/manifest.ts`
- [x] 3. `viewport.themeColor` and `appleWebApp` in `app/layout.tsx`
- [x] 4. `public/sw.js` and `public/offline.html`
- [x] 5. Service worker registration component (`components/layout/ServiceWorker.tsx`)
- [x] 6. `headers()` in `next.config.ts`
- [x] 7. Install button: "Install app" in the account menu
- [ ] 8. Deployed and tested on Android, iPhone and desktop

## Later

- **Push notifications** (e.g. "Write today's journal entry"): Next.js guide steps 2–4. Needs VAPID keys,
  a `push_subscriptions` table and a send endpoint in FastAPI. On iPhone, push works only after the app
  is added to the home screen (iOS 16.4+).
- **Offline notes**: keep recent notes in IndexedDB and sync when back online. A big change; plan it separately.
- **App stores**: wrap the site with Capacitor (see the "mobile app" options) once the PWA works well.

## Notes

- Login is unchanged: the refresh token stays an httpOnly cookie, because the PWA is the same website.
- The installed app always loads the live site, so a deploy updates it with no store review.
- If installing stops working, check that `/manifest.webmanifest` and `/sw.js` load over HTTPS without errors.
