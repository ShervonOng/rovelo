import { MockTrackerService } from './tracker/MockTrackerService';
import type { TrackerService } from './tracker/TrackerService';
import { MockAppConfigService } from './appConfig/MockAppConfigService';
import type { AppConfigService } from './appConfig/AppConfigService';

/** Service registry — swap implementations here (e.g. BLE in a native build). */
export const services: { tracker: TrackerService; appConfig: AppConfigService } = {
  tracker: new MockTrackerService(),
  appConfig: new MockAppConfigService(),
};
