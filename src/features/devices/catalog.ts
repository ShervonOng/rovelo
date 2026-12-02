import type { DeviceAction, GestureMap, ProductKind } from './types';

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
  /** Primary actions on the live-tracking screen, in priority order (max 4). */
  actions: DeviceAction[];
  defaultGestures?: GestureMap;
}

export const PRODUCTS: Record<ProductKind, ProductSpec> = {
  quicpin: {
    kind: 'quicpin',
    name: 'Quicpin',
    blurb: 'Paper-thin sticker for passports, wallets and small things.',
    setupSteps: ['Keep Quicpin close to your phone', 'Pull the tab when ready', 'Start searching for Quicpin'],
    searchingHint: 'Listening for the chime from your Quicpin',
    actions: ['directions', 'share'],
  },
  nabi: {
    kind: 'nabi',
    name: 'Nabi',
    blurb: 'A charm for keys and bags — with sound, gestures and Amigo.',
    setupSteps: ['Keep Nabi close to your phone', 'Press and hold Nabi for 5 seconds', 'Start searching for Nabi'],
    searchingHint: 'Hold on — Nabi glows softly once it is found',
    actions: ['sound', 'amigo', 'share', 'gestures'],
    defaultGestures: {
      singleTap: 'Ring my phone',
      doubleTap: 'Share my location',
      longPress: 'Ping my Amigos',
    },
  },
};

export const PRODUCT_ORDER: ProductKind[] = ['quicpin', 'nabi'];

export const GESTURE_CHOICES = [
  'Ring my phone',
  'Share my location',
  'Ping my Amigos',
  'Do nothing',
] as const;

export const ACTION_LABEL: Record<DeviceAction, string> = {
  directions: 'Get directions',
  share: 'Share location',
  sound: 'Play sound',
  amigo: 'Find my Amigo',
  gestures: 'Gestures',
};
