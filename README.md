# Rovelo

> Peace of mind, anywhere you go — tracking made simple and beautiful.

Rovelo is a lifestyle-editorial tracking app for **Nabi** (a charm for keys and bags) and **Quicpin** (a paper-thin sticker tracker). This repo is the **interactive phone mockup**. It is a clickable prototype that runs inside an iOS or Android device frame and adapts live to each device's screen size and aspect ratio.

## Run it

```bash
npm install
npm run dev            # http://localhost:5173
npm run build:single   # dist/index.html — one self-contained file you can share
```

On a real phone the frame disappears and the app runs full-screen using the phone's own safe areas.

## What's in the prototype

| Flow | Screens |
| --- | --- |
| First-time user | Splash → Welcome → Register → empty Home ("Add your first tracker") |
| Returning user | Welcome → Sign in → populated Home (one out-of-range reminder) |
| Pairing | Add device → Set up (looping linework animation: Quicpin's tab pulled out / Nabi pressed and held for 5 s) → Searching → Paired (1.5 s) → Live tracking |
| Live tracking | Ring grows and the screen warms as you get closer · Get directions (simulated walk) · Play sound (Nabi) · Gestures (Nabi) · Settings tile (rename, left-behind alert, firmware version, remove) |
| Tabs | Home · Amigos (Find my Amigo: Amigos, requests, groups and their buzz, the one designated Nabi) · Profile · Settings (Device updates with auto-update) |

Use the device bar at the top to switch between **iPhone 16 Pro, 16 Pro Max, SE (16:9), Pixel 9 (20:9), Galaxy S24, Z Fold cover (23:9) and Z Fold open**. Use ↺ to restart the demo as a first-time user.

## Design principles applied

- **Hick's law**: four tabs only. Each screen has one primary action. The tracking screen shows at most 4 actions, and the rest sit behind the slide-up sheet.
- **Fitts's law**: every tap target is at least 48 px. Primary buttons are 56 px tall, full width and pinned in the thumb zone. Whole rows and tiles are tappable.
- **Miller's law**: setup is 3 steps, settings come in groups of 3 or fewer, the device card shows about 5 facts, and Home shows at most one reminder.
- **Readability**: body text is never below 15 px. The type scale adjusts with screen width (0.92–1.12×), and line length is capped on unfolded screens.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for how the code is organised and how to add features.
