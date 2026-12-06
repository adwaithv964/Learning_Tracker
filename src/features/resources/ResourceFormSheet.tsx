import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Select, Sheet, Textarea, Toast } from '../../components/ui';
import type { CreateResourceInput, Resource, ResourceStatus } from '../../lib/db';
import { safeExternalHref } from '../../lib/logic/resources';

export interface ResourceFormSheetProps {
  open: boolean;
  initial?: Resource | null;
  saving: boolean;
  errorMsg: string | null;
  onClose: () => void;
  onSave: (values: CreateResourceInput, existingId?: string) => Promise<void>;
}

export function ResourceFormSheet({
  open,
  initial,
  saving,
  errorMsg,
  onClose,
  onSave,
}: ResourceFormSheetProps) {
  const [title, setTitle] = useState('');
  const [phase, setPhase] = useState('1');
  const [category, setCategory] = useState('other');
  const [provider, setProvider] = useState('');
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<ResourceStatus>('todo');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? '');
    setPhase(String(initial?.phase ?? 1));
    setCategory(initial?.category ?? 'other');
    setProvider(initial?.provider ?? '');
    setUrl(initial?.url ?? '');
    setStatus(initial?.status ?? 'todo');
    setNotes(initial?.notes ?? '');
    setValidationError(null);
  }, [open, initial]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Enter a resource title.');
      return;
    }
    const trimmedUrl = url.trim();
    if (trimmedUrl && !safeExternalHref(trimmedUrl)) {
      setValidationError('URL must start with http:// or https://.');
      return;
    }

    await onSave(
      {
        title: trimmedTitle,
        phase: Number(phase),
        category: category.trim() || 'other',
        provider: provider.trim() || null,
        url: trimmedUrl || null,
        status,
        notes: notes.trim() || null,
        sort: initial?.sort ?? 0,
      },
      initial?.id,
    );
  };

  const activeError = validationError ?? errorMsg;

  return (
    <Sheet open={open} onClose={onClose} title={initial ? 'Edit resource' : 'Add resource'}>
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {activeError ? <Toast tone="danger" message={activeError} /> : null}
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="PortSwigger Web Security Academy"
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Phase"
            value={phase}
            onChange={(e) => setPhase(e.target.value)}
            options={[
              { value: '1', label: 'Phase 1' },
              { value: '2', label: 'Phase 2' },
              { value: '3', label: 'Phase 3' },
              { value: '4', label: 'Phase 4 (Cleanup)' },
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ResourceStatus)}
            options={[
              { value: 'todo', label: 'Todo' },
              { value: 'active', label: 'Active' },
              { value: 'paused', label: 'Paused' },
              { value: 'done', label: 'Done' },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          <Input label="Provider" value={provider} onChange={(e) => setProvider(e.target.value)} />
        </div>
        <Input
          label="Link (optional)"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..."
        />
        <Textarea label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
