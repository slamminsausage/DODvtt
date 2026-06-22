# Shipping Dead Orbit Decay to mobile

The app is a Vite + React SPA that is now also an installable **PWA** (offline
app shell + manifest). From there, two paths reach the app stores. Capacitor is
recommended because it produces real native projects for both stores from the
same web build.

## What's already done

- `public/manifest.webmanifest` — install metadata (name, colors, icon).
- `public/sw.js` — offline service worker (app shell + hashed-asset cache;
  Supabase/cross-origin requests are left alone, so cloud sync degrades to Local
  Mode when offline). Registered in `src/main.tsx` for production builds only.
- `index.html` — manifest link, `theme-color`, and Apple web-app meta.
- `capacitor.config.json` — appId `com.deadorbitdecay.app`, `webDir: dist`.

### One manual asset step (needs a rasterizer / design tool)

The manifest and Apple touch icon currently point at `dod-mark.svg`. For best
results — especially **iOS, which ignores SVG touch icons** — generate PNGs from
that SVG and add them:

- `public/icons/icon-192.png`, `public/icons/icon-512.png` (add to `manifest.webmanifest`).
- A **maskable** 512 variant with ~10% safe padding (`"purpose": "maskable"`).
- `public/apple-touch-icon.png` at 180×180, referenced from `index.html`.

[realfavicongenerator.net](https://realfavicongenerator.net) or `pwa-asset-generator` will produce the full set from the SVG.

## Verify the PWA

```bash
npm run build && npm run preview
# Open the preview URL, DevTools → Application → Manifest / Service Workers.
# Toggle "Offline" and reload — the app should still load.
```

## Capacitor → native stores (recommended)

Run from `app/`:

```bash
npm i -D @capacitor/cli
npm i @capacitor/core @capacitor/android @capacitor/ios
npm run build
npx cap add android
npx cap add ios        # macOS + Xcode only
npx cap sync           # re-run after every `npm run build`
npx cap open android   # build/run in Android Studio
npx cap open ios       # build/run in Xcode (macOS only)
```

`capacitor.config.json` already points Capacitor at `dist`, so `npx cap sync`
copies each fresh web build into the native shells.

### Notes that affect store review

- **Supabase OAuth**: the sign-in redirect must return to the app via a custom
  URL scheme / deep link — configure this in the provider and in the native
  project, or auth will dead-end inside the webview.
- **Apple Guideline 4.2 (minimum functionality)**: Apple rejects thin
  "just a website" wrappers. The offline play, character builder, and GM tools
  help; adding a native feature or two (e.g. push for campaign updates) makes
  review safer. Google Play (Trusted Web Activity or Capacitor) is far more
  lenient.
- Both stores require **app icons, splash screens, screenshots, and a privacy
  policy URL** (you use Supabase auth, so disclose data handling).

## Costs

| | Cost |
|---|---|
| Google Play developer account | **$25 one-time** |
| Apple Developer Program | **$99 / year** (required to sign + publish) |
| A Mac (or cloud Mac CI) to build iOS | hardware / service |
| Capacitor / Bubblewrap / PWABuilder | free (open source) |

## Suggested order

PWA (done) → Capacitor wrap → test on a real Android device → publish to Google
Play first → then Apple once the Android build is proven.
