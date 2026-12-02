import type { DiscoveredTracker, Reading, TrackerService } from './TrackerService';
import type { ProductKind } from '@/features/devices/types';

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

/** Simulated radio so every flow in the mockup is interactive. */
export class MockTrackerService implements TrackerService {
  async discover(product: ProductKind, signal: AbortSignal): Promise<DiscoveredTracker> {
    await wait(2600, signal);
    return {
      code: String(1000 + Math.floor(Math.random() * 9000)),
      product,
      batteryPct: 100,
      distanceM: 0.4,
    };
  }

  watch(_id: string, initial: Reading, onReading: (r: Reading) => void, opts?: { approaching?: boolean }) {
    let d = initial.distanceM;
    const tick = setInterval(() => {
      if (opts?.approaching) {
        // Walking towards it: close ~25% of the gap each tick, with a little noise.
        d = Math.max(0.3, d * 0.74 - 0.3 + (Math.random() - 0.5) * 0.3);
      } else {
        // Idle: small signal jitter around the current value.
        d = Math.max(0.3, d + (Math.random() - 0.5) * Math.max(0.2, d * 0.06));
      }
      onReading({ distanceM: d, connected: initial.connected, batteryPct: initial.batteryPct });
    }, 900);
    return () => clearInterval(tick);
  }

  async playSound(): Promise<void> {
    /* no-op in mockup — UI animates locally */
  }
}
