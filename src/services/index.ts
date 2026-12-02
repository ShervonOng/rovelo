import { MockTrackerService } from './tracker/MockTrackerService';
import type { TrackerService } from './tracker/TrackerService';

/** Service registry — swap implementations here (e.g. BLE in a native build). */
export const services: { tracker: TrackerService } = {
  tracker: new MockTrackerService(),
};
