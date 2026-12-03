import type { AppConfigService, VersionPolicy } from './AppConfigService';
import { APP_VERSION } from '@/app/release';

/** Stands in for a remote config endpoint (e.g. GET /config/version). */
export class MockAppConfigService implements AppConfigService {
  async getVersionPolicy(): Promise<VersionPolicy> {
    await new Promise((r) => setTimeout(r, 250));
    return {
      minimumVersion: APP_VERSION,
      latestVersion: APP_VERSION,
      releaseNotes: ['Software updates for Nabi and Quicpin', 'Close left-behind reminders', 'Admins and members, clearly sorted'],
    };
  }
}
