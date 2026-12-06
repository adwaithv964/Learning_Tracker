import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Select, Sheet, Toast } from '../../components/ui';
import type { Resource, Task } from '../../lib/db';

export interface ManualSessionSheetProps {
  open: boolean;
  tasks: readonly Task[];
  resources: readonly Resource[];
  saving: boolean;
  onClose: () => void;
  onSave: (payload: {
    minutes: number;
    task_id: string | null;
    resource_id: string | null;
  }) => Promise<void>;
}

export function ManualSessionSheet({
  open,
  tasks,
  resources,
  saving,
  onClose,
  onSave,
}: ManualSessionSheetProps) {
  const [minutes, setMinutes] = useState('25');
  const [taskId, setTaskId] = useState('');
  const [resourceId, setResourceId] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setMinutes('25');
    setTaskId('');
    setResourceId('');
    setErrorMsg(null);
  }, [open]);

  const handleTaskChange = (nextTaskId: string) => {
    setTaskId(nextTaskId);
    const matched = tasks.find((t) => t.id === nextTaskId);
    if (matched?.resource_id) setResourceId(matched.resource_id);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const mins = Number(minutes);
    if (!Number.isInteger(mins) || mins < 1 || mins > 600) {
      setErrorMsg('Enter between 1 and 600 minutes.');
      return;
    }
    await onSave({
      minutes: mins,
      task_id: taskId || null,
      resource_id: resourceId || null,
    });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Log study minutes">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {errorMsg ? <Toast tone="danger" message={errorMsg} /> : null}
        <Input
          label="Minutes studied"
          type="number"
          min={1}
          max={600}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          required
        />
        <Select
          label="Task (optional)"
          value={taskId}
          onChange={(e) => handleTaskChange(e.target.value)}
          options={[
            { value: '', label: 'None' },
            ...tasks.map((t) => ({ value: t.id, label: t.title })),
          ]}
        />
        <Select
          label="Resource (optional)"
          value={resourceId}
          onChange={(e) => setResourceId(e.target.value)}
          options={[
            { value: '', label: 'None' },
            ...resources.map((r) => ({ value: r.id, label: r.title })),
          ]}
        />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Log minutes'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
