export interface BuildInfo {
  version: string;
  buildDate: string;
  commitHash: string;
}

export function getBuildInfo(): BuildInfo {
  return {
    version: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.1.0',
    buildDate: typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '',
    commitHash: typeof __COMMIT_HASH__ !== 'undefined' ? __COMMIT_HASH__ : '',
  };
}

export function formatBuildLabel(info: BuildInfo): string {
  const parts = [`v${info.version}`];
  if (info.buildDate) parts.push(`built ${info.buildDate}`);
  if (info.commitHash) parts.push(`(${info.commitHash})`);
  return `LearnFlow ${parts.join(' ')}`;
}
