import { useState, type FormEvent } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { Checkbox, Chip, IconButton, Input } from '../../components/ui';
import type { Resource, Task } from '../../lib/db';
import { MAX_QUICK_TITLE_LENGTH, normalizeQuickTitle } from '../../lib/logic/quickCapture';

export interface QuickWinRowProps {
  task: Task;
  resource?: Resource;
  busy: boolean;
  onToggleDone: (task: Task) => void;
  onEdit: (id: string, title: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
}

export function QuickWinRow({
  task,
  resource,
  busy,
  onToggleDone,
  onEdit,
  onDelete,
}: QuickWinRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [savingEdit, setSavingEdit] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeQuickTitle(draft);
    if (!cleaned) return;
    setSavingEdit(true);
    try {
      const ok = await onEdit(task.id, cleaned);
      if (ok) setEditing(false);
    } finally {
      setSavingEdit(false);
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="py-2 flex items-end gap-2">
        <div className="flex-1 min-w-0">
          <Input
            label={`Edit ${task.title}`}
            value={draft}
            maxLength={MAX_QUICK_TITLE_LENGTH}
            onChange={(e) => setDraft(e.target.value)}
            disabled={savingEdit}
          />
        </div>
        <IconButton label="Save quick item" type="submit" disabled={savingEdit || !draft.trim()}>
          <Check size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
        <IconButton
          label="Cancel edit"
          disabled={savingEdit}
          onClick={() => {
            setDraft(task.title);
            setEditing(false);
          }}
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </form>
    );
  }

  const parts: string[] = [];
  if (resource) parts.push(resource.title);
  if (task.planned_minutes !== 25) parts.push(`${task.planned_minutes} min`);
  const description = parts.length > 0 ? parts.join(' · ') : undefined;

  return (
    <div className="py-1.5 flex items-center justify-between gap-2">
      <Checkbox
        label={task.title}
        description={description}
        checked={task.status === 'done'}
        disabled={busy || task.status === 'skipped'}
        onChange={() => onToggleDone(task)}
        className="flex-1 min-w-0"
      />
      <div className="flex items-center shrink-0">
        {task.status === 'skipped' ? <Chip className="mr-1">Skipped</Chip> : null}
        <IconButton
          label={`Edit ${task.title}`}
          disabled={busy}
          onClick={() => {
            setDraft(task.title);
            setEditing(true);
          }}
        >
          <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Delete ${task.title}`}
          disabled={busy}
          onClick={() => void onDelete(task.id)}
        >
          <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
