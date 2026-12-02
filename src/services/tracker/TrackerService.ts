import type { ProductKind } from '@/features/devices/types';

/**
 * Boundary between the UI and tracking hardware.
 *
 * The mockup ships with `MockTrackerService` (simulated radio). A real build
 * swaps in a BLE / UWB implementation with the same interface — no screen code
 * changes. Register the implementation in `services/index.ts`.
 */
export interface DiscoveredTracker {
  code: string;
  product: ProductKind;
  batteryPct: number;
  distanceM: number;
}

export interface Reading {
  distanceM: number;
  connected: boolean;
  batteryPct: number;
}

export interface TrackerService {
  /** Resolves when a tracker of this product is found; rejects on abort. */
  discover(product: ProductKind, signal: AbortSignal): Promise<DiscoveredTracker>;
  /** Streams live readings for one tracker. Returns an unsubscribe fn. */
  watch(deviceId: string, initial: Reading, onReading: (r: Reading) => void, opts?: { approaching?: boolean }): () => void;
  playSound(deviceId: string, on: boolean): Promise<void>;
}
