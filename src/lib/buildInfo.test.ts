import { describe, expect, it } from 'vitest';
import { formatBuildLabel, getBuildInfo } from './buildInfo';

describe('buildInfo', () => {
  it('formats build label with version, build date, and optional commit hash', () => {
    expect(formatBuildLabel({ version: '0.1.0', buildDate: '2026-12-08', commitHash: 'abc1234' })).toBe(
      'LearnFlow v0.1.0 built 2026-12-08 (abc1234)',
    );
    expect(formatBuildLabel({ version: '0.1.0', buildDate: '2026-12-08', commitHash: '' })).toBe(
      'LearnFlow v0.1.0 built 2026-12-08',
    );
  });

  it('exposes injected build metadata in Vite/Vitest', () => {
    const info = getBuildInfo();
    expect(info.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(info.buildDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
