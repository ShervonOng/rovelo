export type ProductKind = 'quicpin' | 'nabi';

export type DeviceAction = 'directions' | 'share' | 'sound' | 'amigo' | 'gestures';

export type GestureTrigger = 'singleTap' | 'doubleTap' | 'longPress';

export type GestureMap = Record<GestureTrigger, string>;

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
  addedAt: number;
}

export type Proximity = 'here' | 'near' | 'nearby' | 'far';
