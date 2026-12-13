# Mizu Garden

A calm, ink-wash aquarium game for phones: feed the fish, help them grow, collect what they drop.
Built with Expo (React Native) + TypeScript, rendered with react-native-skia.

See [`../PLAN.md`](../PLAN.md) for milestones and architecture.

## Run it on your Android phone (Expo Go)

You need: a computer with **Node.js 20+** and the phone on the **same Wi-Fi network**.

1. On the phone, install **Expo Go** from the Google Play Store.
2. On the computer:
   ```bash
   cd game
   npm install
   npx expo start
   ```
3. Open Expo Go, tap **Scan QR code** and scan the QR code shown in the terminal.
   The app bundles and opens (the first load takes a little while).

Troubleshooting:

- **Phone can't connect / stuck loading:** run `npx expo start --tunnel` instead (works across networks and firewalls).
- **"Project is incompatible with this version of Expo Go":** update Expo Go from the Play Store. This project uses Expo SDK 58.
- **Code changes:** save a file and the app reloads automatically. Shake the phone for the developer menu.

iPhone works the same way with Expo Go from the App Store; no Mac is needed for testing.

## Development commands

| Command | What it does |
|---|---|
| `npm start` | Start the dev server (QR code for Expo Go) |
| `npm test` | Run the simulation unit tests |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint (also enforces that `src/sim` has no React/Expo imports) |
| `npm run format` | Prettier |

When adding a package, prefer `npx expo install <name>` so you get the version matching the SDK.

## Project layout

```
src/sim/       pure TypeScript game simulation (fixed 30 Hz step, unit-tested)
  config.ts    ALL balancing numbers: edit this to tune the game
src/render/    Skia drawing: palette, background scenery, per-frame drawing, TankView
src/ui/        React screens and HUD
src/platform/  device adapters (haptics; storage later)
__tests__/     Jest tests for the simulation
```

How a frame works: `TankView` runs a `requestAnimationFrame` loop, advances the simulation in
fixed steps, records the frame into a Skia picture and hands it straight to the native canvas,
so React does not re-render every frame. Player taps become `Command`s; the simulation emits
`SimEvent`s that drive haptics (and later particles and sound).

## Building for the stores (later)

Store builds use **EAS Build** (Expo's cloud build service, free tier available):

1. Before the first store build, change `android.package` / `ios.bundleIdentifier` in `app.json`
   (currently the placeholder `com.mizugarden.game`) to an ID you own, e.g. `com.yourname.mizugarden`.
2. `npm install -g eas-cli`, then `eas login` and `eas build:configure`.
3. Android: `eas build --platform android --profile production` gives an `.aab` to upload to the
   Google Play Console (one-off developer fee). For quick sideloading, add a profile with
   `"android": { "buildType": "apk" }`.
4. iOS (optional): `eas build --platform ios` needs an Apple Developer account (paid yearly);
   EAS handles signing, so no Mac is required.
5. `eas submit` can upload the build to either store.

A **development build** (`eas build --profile development`) is only needed if we ever add a
native library that Expo Go doesn't include. Everything used so far works in Expo Go.
