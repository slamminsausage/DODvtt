# Shipping Dead Orbit Decay to Google Play

The app is a Vite + React SPA, an installable **PWA** (offline app shell), and
now **Capacitor-enabled** so it can wrap into a native Android project from the
same web build. This guide is the Google Play path. (iOS later: `npx cap add ios`
on a Mac + the $99/yr Apple Developer Program.)

## What's already wired up

- **PWA**: `public/manifest.webmanifest`, `public/sw.js` (offline app shell +
  hashed-asset cache; Supabase/cross-origin requests left alone so cloud sync
  degrades to Local Mode offline), registered in `src/main.tsx`.
- **Capacitor**: installed (`@capacitor/core`, `@capacitor/android`,
  `@capacitor/cli`), configured in `capacitor.config.json`
  (`appId: com.deadorbitdecay.app`, `appName: Dead Orbit Decay`, `webDir: dist`).
- **npm scripts**:
  - `npm run android:add`  → scaffold the native `android/` project (run once)
  - `npm run android:sync` → build the web app and copy it into `android/`
  - `npm run android:open` → open the project in Android Studio

## Prerequisites (your machine)

- **Android Studio** (bundles the Android SDK + Gradle).
- **JDK 21** (ships with current Android Studio).
- A **Google Play Developer account** — one-time **$25**.

## 0. App icons & splash (the one manual asset step)

This sandbox has no image rasterizer, so icons still point at `dod-mark.svg`.
Android needs PNGs. Easiest path with Capacitor's asset tool:

```bash
# Put a 1024x1024 PNG at assets/icon.png (and optionally assets/splash.png 2732x2732)
npx @capacitor/assets generate --android
```

That generates every density of launcher icon (and an adaptive icon) into the
native project. Also drop a 192 and 512 PNG into `public/icons/` and reference
them in `manifest.webmanifest` for the PWA install banner.

## 1. Scaffold and sync

```bash
cd app
npm run android:add     # creates android/ (commit it)
npm run android:sync    # build dist/ and copy into android/  (re-run after every web change)
npm run android:open    # launch Android Studio
```

`capacitor.config.json` points Capacitor at `dist`, so `sync` always carries the
latest build in. Run a device/emulator from Android Studio to smoke-test.

## 2. Versioning

Set these in `android/app/build.gradle` for each release:

- `versionCode` — integer, **must increase every upload** (1, 2, 3, …).
- `versionName` — human string (e.g. `0.1.0`).

## 3. Build a signed release bundle (AAB)

Play requires an **Android App Bundle (.aab)**, signed.

1. Create an upload keystore (once, keep it safe and backed up):
   ```bash
   keytool -genkey -v -keystore dod-upload.keystore -alias dod \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Wire it into `android/app/build.gradle` (`signingConfigs` + the `release`
   buildType) — or use Android Studio → **Build → Generate Signed Bundle**.
3. Build: Android Studio → **Build → Generate Signed Bundle / APK → Android App
   Bundle**, or `cd android && ./gradlew bundleRelease`. Output:
   `android/app/build/outputs/bundle/release/app-release.aab`.

Enrolling in **Play App Signing** (recommended) lets Google manage the final
signing key; you keep only the upload key.

## 4. Google Play Console

1. **Create app** → name "Dead Orbit Decay", type App, free.
2. **Internal testing** track first: upload the `.aab`, add your email as a
   tester, install via the opt-in link. Iterate here before production.
3. Complete the required forms (Play won't publish without them):
   - **Store listing**: short + full description, app icon (512), feature
     graphic (1024×500), ≥2 phone screenshots.
   - **Privacy policy URL** (required — you use Supabase auth; disclose it).
   - **Data safety** form: declare what's collected (email/auth via Supabase,
     local game data) and how it's used.
   - **Content rating** questionnaire.
   - **App access** (note Local Mode works without an account; provide test
     credentials if any flow needs login).
4. Promote internal → closed/open testing → production when ready.

## 5. Supabase auth in the webview

Email/password auth works as-is. **OAuth/magic-link** redirects must return to
the app via a deep link, or they dead-end in the webview:

- Add a custom scheme / App Link and set Supabase's redirect URL to it.
- Register the intent filter in `android/app/src/main/AndroidManifest.xml`.

If you're shipping with email/password only for v1, you can defer this.

## Costs

| | Cost |
|---|---|
| Google Play developer account | **$25 one-time** |
| Android Studio / SDK / Capacitor | free |
| (Later) Apple Developer Program + a Mac | $99/yr + hardware |

## Alternative: Trusted Web Activity (no native project)

Because the app is a solid PWA, you could instead wrap the **deployed Netlify
URL** as a TWA with [PWABuilder](https://www.pwabuilder.com) or Bubblewrap —
lighter to maintain, but no native APIs and it needs a Digital Asset Links file
on the host. Capacitor (above) is the more future-proof base for a full game app.
