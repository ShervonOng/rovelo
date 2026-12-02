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
}
