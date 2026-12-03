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

/** A named circle of Amigos, e.g. "Family" or "Running club". */
export interface AmigoGroup {
  id: string;
  name: string;
}
