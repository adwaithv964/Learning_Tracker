import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

export function getBuildMeta() {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const version = pkg.version ?? '0.1.0';
  const buildDate = new Date().toISOString().slice(0, 10);
  let commitHash = process.env.CF_PAGES_COMMIT_SHA?.trim().slice(0, 7) ?? '';
  if (!commitHash) {
    try {
      commitHash = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {
      commitHash = '';
    }
  }
  return { version, buildDate, commitHash };
}
