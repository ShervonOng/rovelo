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
}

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
