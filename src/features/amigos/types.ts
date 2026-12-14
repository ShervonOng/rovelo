export interface Amigo {
  id: string;
  name: string;
  /** e.g. "Sister", "Running club" */
  relation: string;
  distanceM: number;
  place: string;
  sharing: boolean;
  /** Avatar tint, picked from the palette. */
  tint: string;
  /** Friend group this Amigo belongs to (optional). */
  groupId?: string;
  /** Their own buzz when they're not in a group (a group's buzz wins otherwise). */
  buzz?: number[];
}

/** Someone asking to share with you on Find my Amigo — waiting for your answer. */
export interface AmigoRequest {
  id: string;
  name: string;
  tint: string;
  /** The group they asked to join, if any. */
  groupId?: string;
  sentAt: number;
}

/** Within this distance an Amigo counts as "nearby" (shows a notification). */
export const NEARBY_M = 100;

/** The signed-in user, in admin / member lists. */
export const ME = 'me';

/** A named circle of Amigos, e.g. "Family" or "Running club". */
export interface AmigoGroup {
  id: string;
  name: string;
  /**
   * The group's unique buzz. Nabi's buzzer is monotone, so a buzz is purely
   * rhythm: alternating on / off durations in ms, starting with "on".
   */
  buzz?: number[];
  /** Who can rename, change the buzz, manage Amigos and delete. ME = the user. */
  adminIds: string[];
}
