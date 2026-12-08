export interface BuildMeta {
  version: string;
  buildDate: string;
  commitHash: string;
}

export function getBuildMeta(): BuildMeta;
