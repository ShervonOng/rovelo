export type ProductKind = 'quicpin' | 'nabi';

export type DeviceAction = 'directions' | 'share' | 'sound' | 'amigo' | 'gestures' | 'lost' | 'update';

export type GestureTrigger = 'tap' | 'doubleTap' | 'pressHold' | 'swipeUp' | 'swipeDown';

/** Nabi gestures are set per use-case, e.g. music vs. presenting slides. */
export type GestureCategory = 'entertainment' | 'social' | 'productivity';

export type GestureMap = Record<GestureCategory, Record<GestureTrigger, string>>;

export interface Device {
  id: string;
  /** 4-digit short code shown as "Device ID 4509" on the board. */
  code: string;
  product: ProductKind;
  name: string;
  connected: boolean;
  distanceM: number;
  batteryPct: number;
  /** epoch ms */
  lastSeenAt: number;
  leftBehindAlert: boolean;
  sharing: boolean;
  gestures?: GestureMap;
  /** Software (firmware) version on the tracker. Missing = shipped version, i.e. an update is due. */
  firmware?: string;
  /** Rough, street-level location, e.g. "Kallang Ave, Singapore". */
  place?: string;
  /** Lost mode — set up by the owner; only the owner can edit it. */
  lost?: LostMode;
  /** Amigos this tracker is shared with (ids into the Amigo list). */
  amigoIds?: string[];
  /** Share requests sent by email, not yet accepted. */
  invites?: AmigoInvite[];
  addedAt: number;
}

export interface LostMode {
  /** Optional — shown to the finder so they can call. */
  phone?: string;
  /** Shown to whoever finds the item. Owner-only to edit. */
  message: string;
  notifyWhenFound: boolean;
  emailUpdates: boolean;
  activatedAt: number;
}

export interface AmigoInvite {
  id: string;
  email: string;
  sentAt: number;
  /** Group the friend joins when they accept. */
  groupId?: string;
}

export type Proximity = 'here' | 'near' | 'nearby' | 'far';
