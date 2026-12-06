import { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  ConfirmDialog,
  EmptyState,
  IconButton,
  Input,
  ProgressBar,
  Select,
  Sheet,
  Skeleton,
  StatusPill,
  Tabs,
  Textarea,
  Toast,
} from '../../components/ui';

export function ShowcasePanel({ mode }: { mode: 'light' | 'dark' }) {
  const [checked, setChecked] = useState(true);
  const [tab, setTab] = useState<'all' | 'active'>('all');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showToast, setShowToast] = useState(true);
  const [title, setTitle] = useState('PortSwigger SQLi lab');

  return (
    <div className={`${mode} bg-bg text-text p-4 rounded-card border border-border space-y-4`}>
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold capitalize">{mode} theme</span>
        <StatusPill status="active" />
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <IconButton label="Add item" variant="secondary">
            <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusPill status="todo" />
          <StatusPill status="active" />
          <StatusPill status="paused" />
          <StatusPill status="done" />
          <Chip tone="accent">25 min</Chip>
        </div>
      </Card>

      <Card className="space-y-3">
        <Checkbox
          label="Complete one 25-minute block"
          description="Checked state uses 150ms pop"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
        <Input
          label="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          hint="Keep tasks concrete"
        />
        <Select
          label="Phase"
          defaultValue="1"
          options={[
            { value: '1', label: 'Phase 1 — Foundations' },
            { value: '2', label: 'Phase 2 — Labs' },
          ]}
        />
        <Textarea label="Own words" placeholder="Explain the concept simply..." rows={2} />
      </Card>

      <Card className="space-y-3">
        <Tabs
          ariaLabel={`${mode} filter tabs`}
          value={tab}
          onChange={setTab}
          items={[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active' },
          ]}
        />
        <ProgressBar value={3} max={5} label="Steps completed" />
        <Skeleton className="h-5 w-2/3" />
        {showToast ? (
          <Toast
            message="Saved to today's plan"
            tone="success"
            onDismiss={() => setShowToast(false)}
          />
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setSheetOpen(true)}>
            Open sheet
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
            Open confirm
          </Button>
        </div>
      </Card>

      <Card padding="none">
        <EmptyState
          icon={BookOpen}
          message="No active resources yet."
          actionLabel="Add resource"
          onAction={() => setSheetOpen(true)}
        />
      </Card>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Quick add">
        <p className="text-sm text-text-muted">Bottom sheet on mobile, dialog on desktop.</p>
      </Sheet>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => setShowToast(true)}
        title="Delete entry?"
        message="This removes the item permanently."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
