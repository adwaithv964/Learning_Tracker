import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Select, Sheet, Toast } from '../../components/ui';
import type { IsoDate } from '../../lib/date';
import type { CreateTaskInput, Resource, Task } from '../../lib/db';

export interface TaskFormSheetProps {
  open: boolean;
  planDate: IsoDate;
  initial?: Task | null;
  resources: readonly Resource[];
  saving: boolean;
  onClose: () => void;
  onSave: (values: CreateTaskInput, existingId?: string) => Promise<void>;
}

export function TaskFormSheet({
  open,
  planDate,
  initial,
  resources,
  saving,
  onClose,
  onSave,
}: TaskFormSheetProps) {
  const [title, setTitle] = useState('');
  const [resourceId, setResourceId] = useState('');
  const [plannedStart, setPlannedStart] = useState('');
  const [plannedMinutes, setPlannedMinutes] = useState('25');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? '');
    setResourceId(initial?.resource_id ?? '');
    setPlannedStart(initial?.planned_start ? initial.planned_start.slice(0, 5) : '');
    setPlannedMinutes(String(initial?.planned_minutes ?? 25));
    setErrorMsg(null);
  }, [open, initial]);

  const resourceOptions = [
    { value: '', label: 'None' },
    ...resources.map((r) => ({
      value: r.id,
      label: r.status === 'active' ? r.title : `${r.title} (${r.status})`,
    })),
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = title.trim();
    const mins = Number(plannedMinutes);
    if (!trimmed) {
      setErrorMsg('Enter a task title.');
      return;
    }
    if (!Number.isInteger(mins) || mins < 1 || mins > 600) {
      setErrorMsg('Minutes must be between 1 and 600.');
      return;
    }

    await onSave(
      {
        plan_date: planDate,
        title: trimmed,
        resource_id: resourceId || null,
        planned_start: plannedStart || null,
        planned_minutes: mins,
        sort: initial?.sort ?? 0,
      },
      initial?.id,
    );
  };

  return (
    <Sheet open={open} onClose={onClose} title={initial ? 'Edit task' : 'Add task'}>
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {errorMsg ? <Toast tone="danger" message={errorMsg} /> : null}
        <Input
          label="Task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Complete 1 Pomodoro on Python OOP"
          required
        />
        <Select
          label="Resource (optional)"
          value={resourceId}
          onChange={(e) => setResourceId(e.target.value)}
          options={resourceOptions}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Start time"
            type="time"
            value={plannedStart}
            onChange={(e) => setPlannedStart(e.target.value)}
          />
          <Input
            label="Minutes"
            type="number"
            min={1}
            max={600}
            value={plannedMinutes}
            onChange={(e) => setPlannedMinutes(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save task'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
