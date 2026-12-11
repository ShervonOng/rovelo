import type { AppLogoKey } from '@/components/brand/AppLogo';
import type { DeviceAction, GestureCategory, GestureMap, GestureTrigger, ProductKind } from './types';


/**
 * Product catalog. Adding a new tracker (e.g. a pet tag) means adding one
 * entry here plus its art in `components/ProductArt.tsx` — the add, setup,
 * pairing and tracking flows all read from this object.
 */
export interface ProductSpec {
  kind: ProductKind;
  name: string;
  /** One-line description shown on the "Add device" picker. */
  blurb: string;
  /** ≤ 3 steps (Miller's law) shown on the setup screen. */
  setupSteps: string[];
  /** Copy shown while searching. */
  searchingHint: string;
  /** Actions on the live-tracking screen, in grid order (2 per row). */
  actions: DeviceAction[];
  /** Tracker software: what ships in the box, the latest release, and what's new in it. */
  firmware: { shipped: string; latest: string; notes: string[] };
}

export const PRODUCTS: Record<ProductKind, ProductSpec> = {
  quicpin: {
    kind: 'quicpin',
    name: 'Quicpin',
    blurb: 'Disposable trackers for bottles, passports, helmets and small items.',
    setupSteps: ['Keep Quicpin close to your phone', 'Pull the tab when ready', 'Start searching for Quicpin'],
    searchingHint: 'Looking for Quicpin’s signal',
    actions: ['directions', 'settings'],
    firmware: {
      shipped: '1.1.0',
      latest: '1.2.0',
      notes: ['Longer battery life', 'Stronger signal through bags and wallets', 'More accurate distance'],
    },
  },
  nabi: {
    kind: 'nabi',
    name: 'Nabi',
    blurb: 'A charm for keys and bags — with sound, gestures and find-your-friend features.',
    setupSteps: ['Keep Nabi close to your phone', 'Press and hold Nabi for 5 seconds', 'Start searching for Nabi'],
    searchingHint: 'Looking for Nabi’s signal',
    actions: ['directions', 'sound', 'gestures', 'settings'],
    firmware: {
      shipped: '2.3.0',
      latest: '2.4.0',
      notes: ['Crisper buzzer for group buzzes', 'Faster pairing', 'Better battery life'],
    },
  },
};

export const PRODUCT_ORDER: ProductKind[] = ['quicpin', 'nabi'];

export const GESTURE_TRIGGERS: { key: GestureTrigger; label: string }[] = [
  { key: 'tap', label: 'Tap' },
  { key: 'doubleTap', label: 'Double tap' },
  { key: 'pressHold', label: 'Press & hold' },
  { key: 'swipeUp', label: 'Swipe up' },
  { key: 'swipeDown', label: 'Swipe down' },
];

export interface GestureCategorySpec {
  key: GestureCategory;
  label: string;
  detail: string;
  /** Apps the gestures work with — shown as small monograms on the category tile. */
  apps: { name: string; logo: AppLogoKey }[];
  /** Recommended functions per gesture — first entry is the default. ≤ 4 each. */
  options: Record<GestureTrigger, string[]>;
}

export const GESTURE_CATEGORIES: GestureCategorySpec[] = [
  {
    key: 'entertainment',
    label: 'Entertainment',
    detail: 'Video and music',
    apps: [
      { name: 'YouTube', logo: 'youtube' },
      { name: 'Netflix', logo: 'netflix' },
      { name: 'Spotify', logo: 'spotify' },
    ],
    options: {
      tap: ['Play / pause', 'Like this song', 'Mute', 'Do nothing'],
      doubleTap: ['Next track', 'Skip forward 10 s', 'Do nothing'],
      pressHold: ['Voice assistant', 'Shuffle', 'Do nothing'],
      swipeUp: ['Volume up', 'Next track', 'Do nothing'],
      swipeDown: ['Volume down', 'Previous track', 'Do nothing'],
    },
  },
  {
    key: 'social',
    label: 'Social media',
    detail: 'Posts, stories and photos',
    apps: [
      { name: 'Instagram', logo: 'instagram' },
      { name: 'TikTok', logo: 'tiktok' },
      { name: 'Facebook', logo: 'facebook' },
    ],
    options: {
      tap: ['Like post', 'Pause / play video', 'Do nothing'],
      doubleTap: ['Save post', 'Share post', 'Do nothing'],
      pressHold: ['Take a photo', 'Start recording', 'Do nothing'],
      swipeUp: ['Next post', 'Next story', 'Do nothing'],
      swipeDown: ['Previous post', 'Previous story', 'Do nothing'],
    },
  },
  {
    key: 'productivity',
    label: 'Productivity',
    detail: 'Slides and work',
    apps: [
      { name: 'PowerPoint', logo: 'powerpoint' },
    ],
    options: {
      tap: ['Next slide', 'Start / stop timer', 'Do nothing'],
      doubleTap: ['Previous slide', 'Laser pointer', 'Do nothing'],
      pressHold: ['Start / end presentation', 'Black out screen', 'Focus mode', 'Do nothing'],
      swipeUp: ['Scroll up', 'Previous slide', 'Do nothing'],
      swipeDown: ['Scroll down', 'Next slide', 'Do nothing'],
    },
  },
];

export function defaultGestures(): GestureMap {
  const pick = (c: GestureCategorySpec) =>
    Object.fromEntries(Object.entries(c.options).map(([t, opts]) => [t, opts[0]!])) as Record<GestureTrigger, string>;
  return Object.fromEntries(GESTURE_CATEGORIES.map((c) => [c.key, pick(c)])) as GestureMap;
}

/** Stored gestures with any newer categories filled in from defaults. */
export function withDefaultGestures(g?: Partial<GestureMap>): GestureMap {
  return { ...defaultGestures(), ...g };
}

export const ACTION_LABEL: Record<DeviceAction, string> = {
  directions: 'Get directions',
  sound: 'Play sound',
  gestures: 'Gestures',
  settings: 'Settings',
};

/** The tracker's current software version. */
export const firmwareOf = (d: { product: ProductKind; firmware?: string }) => d.firmware ?? PRODUCTS[d.product].firmware.shipped;

/** True when a newer software release is available for this tracker. */
export const needsUpdate = (d: { product: ProductKind; firmware?: string }) => firmwareOf(d) !== PRODUCTS[d.product].firmware.latest;
