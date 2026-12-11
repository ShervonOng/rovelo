# Architecture

```
src/
├─ mockup/            Device frame, presets & OS chrome (prototype-only; drop for a native build)
├─ app/
│  ├─ AppRoot.tsx     Splash, screen transitions, overlay + toast hosts
│  ├─ TabsShell.tsx   Home · Amigos · Profile · Settings
│  └─ navigation/     Typed routes, stack navigator, route → screen registry
├─ design/
│  ├─ tokens.ts       Palette, spacing (4-pt), radii, type scale, touch sizes, motion
│  ├─ viewport.tsx    useAppViewport(): size, OS, safe insets, typeScale, columns, compactHeight, wide
│  └─ global.css      Fonts (Fraunces + Plus Jakarta Sans), resets, drift keyframes
├─ components/ui/     Design-system primitives (Text, Button, Glass, Screen, Sheet, TabBar, Form…)
├─ features/          One folder per feature: screens, components, sheets, types, catalog
│  ├─ onboarding/  auth/  devices/  amigos/  profile/  settings/
├─ services/          Hardware/API boundaries behind interfaces (TrackerService + Mock)
├─ store/             Zustand app store (persisted) — session, devices, amigos, settings
└─ lib/               Pure helpers (formatting, proximity maths, haptics)
```

## Adaptive layout

Screens never read `window`. Everything comes from `useAppViewport()`, which the mockup fills from the selected device preset. On a real phone it is filled from the real window size and `env(safe-area-inset-*)`.

- `insets`: status bar, notch / Dynamic Island / punch-hole, and home indicator. `<Screen>` pads for them automatically.
- `typeScale`: `<Text>` multiplies the base scale by this, so a 360-pt Android phone and a 440-pt Pro Max both look proportionate.
- `compactHeight` (16:9 phones): hero art and spacing shrink.
- `wide` (unfolded foldables): 3-column grid and a capped reading width.

## Adding a feature

1. Create `src/features/<feature>/` containing its screens, components and types.
2. Add a typed route in `app/navigation/routes.ts` and register the screen in `app/navigation/screens.tsx`.
3. Put any state in a slice of `store/appStore.ts`, or in a separate Zustand store if it is independent.
4. Wrap any hardware or network access in an interface under `services/`, and register the implementation in `services/index.ts`.
5. Build the UI only from `components/ui` and `design/tokens`. No raw colours or pixel values in features.

### Adding a new tracker product

Add an entry to `features/devices/catalog.ts` (name, blurb, ≤ 3 setup steps, actions) plus its art in `components/ProductArt.tsx` and its setup animation in `components/linework/`. The add, setup, pairing and tracking flows all pick it up automatically.

## Path to a native app

The prototype is plain React, so it moves over to **Expo / React Native** with little change:

| Prototype | Native |
| --- | --- |
| `mockup/` | removed: the app root mounts directly |
| `useNav` stack | Expo Router (screens already call only `push / back / replace / home / finishFlow`) |
| `div` / `button` primitives in `components/ui` | `View` / `Pressable`. Feature code is untouched because it only uses the primitives |
| `MockTrackerService` | BLE / UWB service implementing `TrackerService` |
| `lib/haptics.ts` | `expo-haptics` |
| `safeStorage` | AsyncStorage / MMKV |

## Launch version check (forced update)

At launch `AppRoot` waits for the splash and `services.appConfig.getVersionPolicy()` together. If the
installed version (`src/app/release.ts`) is below `minimumVersion`, the app renders `UpdateGate`
instead of any route: a blocking card that links to the App Store / Google Play (by OS). In the
mockup the store page is simulated; "Open" relaunches at the new version. If the check fails
(offline) the app opens normally rather than locking people out.

- Swap `MockAppConfigService` for a real endpoint (e.g. remote config) — the gate doesn't change.
- Demo: the mockup's **Outdated app** button, or `?outdated` in the URL on a real phone.
