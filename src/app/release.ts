/**
 * The version of this build. In a native build this comes from the binary
 * (CFBundleShortVersionString / versionName); here it's a constant.
 */
export const APP_VERSION = '1.0.0';

/** Version an outdated install pretends to be, for the forced-update demo. */
export const DEMO_OUTDATED_VERSION = '0.9.0';

const KEY = 'rovelo.demo.installedVersion';

/**
 * The installed version. The demo can pretend an old build is installed
 * (mockup toolbar, or `?outdated` in the URL on a real phone) so the launch
 * check blocks the app until it's "updated" from the simulated store.
 */
export function installedVersion(): string {
  try {
    if (new URLSearchParams(location.search).has('outdated') && !sessionStorage.getItem(KEY + '.urlDone')) {
      sessionStorage.setItem(KEY + '.urlDone', '1');
      localStorage.setItem(KEY, DEMO_OUTDATED_VERSION);
    }
    return localStorage.getItem(KEY) ?? APP_VERSION;
  } catch {
    return APP_VERSION;
  }
}

/** Demo: pretend an old build is (or isn't) installed. */
export function setDemoInstalledVersion(version: string | null) {
  try {
    if (version) localStorage.setItem(KEY, version);
    else localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
