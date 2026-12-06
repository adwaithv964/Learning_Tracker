import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Select, Sheet, Textarea, Toast } from '../../components/ui';
import type { Resource } from '../../lib/db';

export interface AddCardSheetProps {
  open: boolean;
  resources: readonly Resource[];
  saving: boolean;
  onClose: () => void;
  onSave: (payload: {
    front: string;
    back: string;
    resource_id: string | null;
    dueWhen: 'today' | 'tomorrow';
  }) => Promise<void>;
}

export function AddCardSheet({ open, resources, saving, onClose, onSave }: AddCardSheetProps) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [resourceId, setResourceId] = useState('');
  const [dueWhen, setDueWhen] = useState<'today' | 'tomorrow'>('today');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFront('');
    setBack('');
    setResourceId('');
    setDueWhen('today');
    setErrorMsg(null);
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!front.trim() || !back.trim()) {
      setErrorMsg('Enter both front and back text.');
      return;
    }
    await onSave({
      front: front.trim(),
      back: back.trim(),
      resource_id: resourceId || null,
      dueWhen,
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title="Add review card">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {errorMsg ? <Toast tone="danger" message={errorMsg} /> : null}
        <Input
          label="Front"
          value={front}
          onChange={(e) => setFront(e.target.value)}
          placeholder="What port does SSH use by default?"
          required
        />
        <Textarea
          label="Back"
          value={back}
          onChange={(e) => setBack(e.target.value)}
          placeholder="TCP port 22"
          rows={3}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="First due"
            value={dueWhen}
            onChange={(e) => setDueWhen(e.target.value as 'today' | 'tomorrow')}
            options={[
              { value: 'today', label: 'Today' },
              { value: 'tomorrow', label: 'Tomorrow' },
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
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save card'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
