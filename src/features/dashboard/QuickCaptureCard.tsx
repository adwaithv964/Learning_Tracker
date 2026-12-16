import { useState, type FormEvent } from 'react';
import { Button, Card, ChoiceChip, Input, Select } from '../../components/ui';
import type { Resource, Task } from '../../lib/db';
import { MAX_QUICK_TITLE_LENGTH, normalizeQuickTitle } from '../../lib/logic/quickCapture';
import { TodayWinsSection } from './TodayWinsSection';

export interface QuickCapturePayload {
  title: string;
  mode: 'done' | 'todo';
  resource_id: string | null;
  planned_minutes: number;
}

export interface QuickCaptureCardProps {
  quickTasks: readonly Task[];
  resources: readonly Resource[];
  busy: boolean;
  onAdd: (payload: QuickCapturePayload) => Promise<boolean>;
  onToggleDone: (task: Task) => void;
  onEdit: (id: string, title: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
}

export function QuickCaptureCard({
  quickTasks,
  resources,
  busy,
  onAdd,
  onToggleDone,
  onEdit,
  onDelete,
}: QuickCaptureCardProps) {
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<'done' | 'todo'>('done');
  const [showDetails, setShowDetails] = useState(false);
  const [resourceId, setResourceId] = useState('');
  const [minutes, setMinutes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resourceMap = new Map(resources.map((r) => [r.id, r]));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeQuickTitle(title);
    if (!cleaned) return;

    const parsedMins = minutes.trim() ? Number(minutes) : 25;
    const safeMins =
      Number.isInteger(parsedMins) && parsedMins >= 1 && parsedMins <= 600 ? parsedMins : 25;

    setSubmitting(true);
    try {
      const ok = await onAdd({
        title: cleaned,
        mode,
        resource_id: resourceId || null,
        planned_minutes: safeMins,
      });
      if (ok) {
        setTitle('');
        setMinutes('');
        setResourceId('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Quick capture</h2>
        <Button type="button" variant="ghost" size="sm" onClick={() => setShowDetails((v) => !v)}>
          {showDetails ? 'Hide details' : 'Details'}
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
        <Input
          label="What did you do or need to do?"
          value={title}
          maxLength={MAX_QUICK_TITLE_LENGTH}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What did you do or need to do?"
          disabled={submitting}
        />

        {showDetails ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Select
              label="Resource (optional)"
              value={resourceId}
              disabled={submitting}
              onChange={(e) => setResourceId(e.target.value)}
              options={[
                { value: '', label: 'None' },
                ...resources.map((r) => ({ value: r.id, label: r.title })),
              ]}
            />
            <Input
              label="Minutes (optional)"
              type="number"
              min={1}
              max={600}
              placeholder="25"
              value={minutes}
              disabled={submitting}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2" role="group" aria-label="Capture mode">
            <ChoiceChip
              selected={mode === 'done'}
              disabled={submitting}
              onClick={() => setMode('done')}
            >
              Already done
            </ChoiceChip>
            <ChoiceChip
              selected={mode === 'todo'}
              disabled={submitting}
              onClick={() => setMode('todo')}
            >
              To do today
            </ChoiceChip>
          </div>
          <Button type="submit" size="sm" disabled={submitting || busy}>
            {submitting ? 'Saving...' : 'Add'}
          </Button>
        </div>
      </form>

      <TodayWinsSection
        quickTasks={quickTasks}
        resourceMap={resourceMap}
        busy={busy || submitting}
        onToggleDone={onToggleDone}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </Card>
  );
}
