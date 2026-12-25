# Guiddini — Capacitor client

The Guiddini mobile app: React + Vite + Tailwind v4 + shadcn/ui, shipped to
iOS and Android through Capacitor. It talks to `guiddini-api` (Fastify +
Better Auth + Prisma).

This is a port of the Expo/HeroUI app in `guiddini-native`, keeping the same
screens and visual language but rebuilt on the web stack.

## Getting started

```bash
npm install
npm run dev
```

Point `VITE_API_URL` at your API (see `src/lib/constants.ts` for the
fallback); `.env.local` already points at `http://localhost:4869` for a
locally-running `guiddini-api`.

The dev server is pinned to port **5173** on purpose — that exact origin is in
the API's CORS allowlist (`src/app.ts`), alongside `capacitor://localhost` for
device builds. Changing the port means changing the API too.

## Shipping to a device

```bash
npm run sync          # build + npx cap sync
npx cap add android   # first time only
npm run android
```

## Layout

| Path | What lives there |
| --- | --- |
| `src/pages` | One file per route, mirrors the native app's screens |
| `src/components` | Shared app components (cards, sheets, headers) |
| `src/components/ui` | shadcn primitives — regenerate with the `shadcn` CLI |
| `src/services` | One module per API resource, called through TanStack Query |
| `src/lib` | axios instance, auth client, i18n, formatting, uploads |
| `src/translations` | `en` / `fr` / `ar` bundles, loaded by i18next |

## Notes

- **Light-only brand.** White surfaces, orange accent. The theme variables in
  `src/globals.css` carry a dark block for future use, but `main.tsx` pins the
  document to `light`.
- **Auth** is passwordless email OTP via Better Auth. The bearer token is
  captured from the `set-auth-token` response header and stored in
  `localStorage` (see `src/lib/auth-client.ts`).
- **Media uploads** go straight to R2 through a presigned PUT — the API only
  ever signs the slot (`src/lib/upload.ts`).
- **Request headers must exist on both sides.** A header the API's CORS
  `allowedHeaders` doesn't list fails the preflight and never leaves the
  WebView. The client currently sends `ngrok-skip-browser-warning`, so that
  header is in the API's list too — change one, change the other.
- **ngrok + Capacitor is a trap.** On a free tunnel, ngrok answers any **GET**
  carrying a browser User-Agent with an HTML interstitial instead of proxying
  it. Every request from the WebView has a browser UA, and **POSTs are let
  through while GETs are not** — so sign-in appears to succeed (POST) while
  `GET /auth/get-session` returns HTML and the app renders as signed out.
  `ngrok-skip-browser-warning: true` is what avoids this; it's inert once the
  API is on a real domain. If the app ever looks logged out right after a
  successful login, check `content-type` on `get-session` first.
- **HashRouter, not BrowserRouter** — Capacitor serves from
  `capacitor://localhost` with no server to rewrite deep paths.
- **Carousels** use `components/ui/carousel` (shadcn + Embla). The home rows
  run `dragFree` for a coasting flick; the activity gallery pages one photo at
  a time. Embla scrolls in physical pixels, so `Carousel` reads
  `document.dir` and passes `direction` through — without it the first slide
  lands off-screen in Arabic. The `.h-scroll` class is for plain chip/date
  strips only, not carousels.

### App icons

`npx @capacitor/assets generate --android` only recognises these exact
filenames in `assets/`, and **silently skips layers it can't find** — a
missing `icon-background.png` still emits an `ic_launcher.xml` that references
`@mipmap/ic_launcher_background`, and the Android build then fails with
`resource mipmap/ic_launcher_background not found`.

| File | Purpose |
| --- | --- |
| `icon.png` | 1024×1024 legacy/round launcher icon |
| `icon-foreground.png` | Adaptive icon foreground (transparent) |
| `icon-background.png` | Adaptive icon background (solid white) |
| `splash.png` / `splash-dark.png` | 2732×2732 splash |

After regenerating, check that `ic_launcher_background.png` exists in every
`android/app/src/main/res/mipmap-*` directory.
