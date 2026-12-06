import { describe, expect, it } from 'vitest';
import {
  buildJsonExport,
  buildUnifiedCsvExport,
  escapeCsvCell,
  type ExportDataPayload,
} from './export';

const EMPTY_PAYLOAD: ExportDataPayload = {
  settings: null,
  resources: [],
  resourceSteps: [],
  dailyPlans: [],
  tasks: [],
  studySessions: [],
  reviewCards: [],
  reviewLogs: [],
  habits: [],
  habitLogs: [],
};

describe('export logic', () => {
  it('builds structured JSON backup', () => {
    const json = buildJsonExport(EMPTY_PAYLOAD, '2026-12-07T00:00:00Z');
    const parsed = JSON.parse(json) as { app: string; version: number; data: ExportDataPayload };
    expect(parsed.app).toBe('LearnFlow');
    expect(parsed.version).toBe(1);
    expect(parsed.data.tasks).toEqual([]);
  });

  it('escapes commas, quotes, newlines, and neutralizes formula prefixes in CSV cells', () => {
    expect(escapeCsvCell('hello, "world"')).toBe('"hello, ""world"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+123')).toBe("'+123");
    expect(escapeCsvCell(null)).toBe('');
  });

  it('builds unified CSV with header and user rows', () => {
    const csv = buildUnifiedCsvExport({
      ...EMPTY_PAYLOAD,
      habits: [
        {
          id: 'h1',
          user_id: 'u1',
          name: 'Python 25 min',
          sort: 0,
          archived: false,
          updated_at: '2026-12-07T00:00:00Z',
        },
      ],
    });
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('table,id,date,title,status,value,notes,updated_at');
    expect(lines[1]).toContain('habits,h1,,Python 25 min,active,0');
  });
});
