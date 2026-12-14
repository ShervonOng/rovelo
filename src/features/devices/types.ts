export type ProductKind = 'quicpin' | 'nabi';

export type DeviceAction = 'directions' | 'sound' | 'gestures' | 'settings';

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
  gestures?: GestureMap;
  /** Software (firmware) version on the tracker. Missing = shipped version, i.e. an update is due. */
  firmware?: string;
  /** Rough, street-level location, e.g. "Kallang Ave, Singapore". */
  place?: string;
  /** Amigos this tracker is shared with (ids into the Amigo list). */
  amigoIds?: string[];
  /** Share requests sent by email, not yet accepted. */
  invites?: AmigoInvite[];
  addedAt: number;
}

export interface AmigoInvite {
  id: string;
  email: string;
  sentAt: number;
  /** Group the friend joins when they accept. */
  groupId?: string;
  /** Their own buzz, for someone added without a group. */
  buzz?: number[];
}

export type Proximity = 'here' | 'near' | 'nearby' | 'far';
