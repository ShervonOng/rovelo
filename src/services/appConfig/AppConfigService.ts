/** What the server says about app versions — fetched once at launch. */
export interface VersionPolicy {
  /** Oldest version still allowed to run. Anything below is blocked until updated. */
  minimumVersion: string;
  /** Newest version in the stores. */
  latestVersion: string;
  /** What's new in the latest version, shown in the store. */
  releaseNotes: string[];
}

export interface AppConfigService {
  getVersionPolicy(): Promise<VersionPolicy>;
}
