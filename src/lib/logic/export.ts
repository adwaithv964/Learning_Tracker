import type {
  DailyPlan,
  Habit,
  HabitLog,
  Resource,
  ResourceStep,
  ReviewCard,
  ReviewLog,
  StudySession,
  Task,
  UserSettings,
} from '../db';

export interface ExportDataPayload {
  settings: UserSettings | null;
  resources: Resource[];
  resourceSteps: ResourceStep[];
  dailyPlans: DailyPlan[];
  tasks: Task[];
  studySessions: StudySession[];
  reviewCards: ReviewCard[];
  reviewLogs: ReviewLog[];
  habits: Habit[];
  habitLogs: HabitLog[];
}

export function buildJsonExport(payload: ExportDataPayload, exportedAt: string): string {
  return JSON.stringify(
    {
      app: 'LearnFlow',
      version: 1,
      exportedAt,
      data: payload,
    },
    null,
    2,
  );
}

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCsvCell(raw: string | number | boolean | null | undefined): string {
  if (raw === null || raw === undefined) return '';
  let str = String(raw);
  if (FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function csvRow(cells: Array<string | number | boolean | null | undefined>): string {
  return cells.map(escapeCsvCell).join(',');
}

export function buildUnifiedCsvExport(payload: ExportDataPayload): string {
  const rows: string[] = [
    csvRow(['table', 'id', 'date', 'title', 'status', 'value', 'notes', 'updated_at']),
  ];

  for (const r of payload.resources) {
    rows.push(
      csvRow([
        'resources',
        r.id,
        r.done_at ?? '',
        r.title,
        r.status,
        `phase ${r.phase}`,
        r.notes ?? '',
        r.updated_at,
      ]),
    );
  }
  for (const s of payload.resourceSteps) {
    rows.push(
      csvRow([
        'resource_steps',
        s.id,
        '',
        s.title,
        s.done ? 'done' : 'todo',
        s.resource_id,
        '',
        s.updated_at,
      ]),
    );
  }
  for (const p of payload.dailyPlans) {
    rows.push(
      csvRow([
        'daily_plans',
        p.id,
        p.plan_date,
        p.priorities.join(' | '),
        p.reviewed_at ? 'reviewed' : 'draft',
        `energy:${p.energy ?? ''} focus:${p.focus ?? ''}`,
        p.learned ?? '',
        p.updated_at,
      ]),
    );
  }
  for (const t of payload.tasks) {
    rows.push(
      csvRow([
        'tasks',
        t.id,
        t.plan_date,
        t.title,
        t.status,
        `${t.planned_minutes}m`,
        t.planned_start ?? '',
        t.updated_at,
      ]),
    );
  }
  for (const ss of payload.studySessions) {
    rows.push(
      csvRow([
        'study_sessions',
        ss.id,
        ss.session_date,
        ss.kind,
        'logged',
        `${ss.minutes}m`,
        ss.resource_id ?? '',
        ss.updated_at,
      ]),
    );
  }
  for (const c of payload.reviewCards) {
    rows.push(
      csvRow([
        'review_cards',
        c.id,
        c.due_date,
        c.front,
        `stage ${c.stage}`,
        c.last_reviewed ?? '',
        c.back,
        c.updated_at,
      ]),
    );
  }
  for (const rl of payload.reviewLogs) {
    rows.push(
      csvRow([
        'review_logs',
        rl.id,
        rl.reviewed_on,
        rl.card_id,
        rl.result,
        `${rl.stage_before}->${rl.stage_after}`,
        '',
        rl.created_at,
      ]),
    );
  }
  for (const h of payload.habits) {
    rows.push(
      csvRow([
        'habits',
        h.id,
        '',
        h.name,
        h.archived ? 'archived' : 'active',
        h.sort,
        '',
        h.updated_at,
      ]),
    );
  }
  for (const hl of payload.habitLogs) {
    rows.push(
      csvRow([
        'habit_logs',
        `${hl.habit_id}:${hl.log_date}`,
        hl.log_date,
        hl.habit_id,
        hl.done ? 'done' : 'missed',
        '',
        '',
        hl.updated_at,
      ]),
    );
  }

  return rows.join('\r\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
