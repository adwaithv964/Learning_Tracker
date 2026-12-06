import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Button, Chip, ConfirmDialog, Sheet, StatusPill } from '../../components/ui';
import type { Resource, ResourceStep } from '../../lib/db';
import { safeExternalHref } from '../../lib/logic/resources';
import { ResourceStepsSection } from './ResourceStepsSection';

export interface ResourceDetailSheetProps {
  resource: Resource | null;
  steps: readonly ResourceStep[];
  minutesStudied: number;
  onClose: () => void;
  onEdit: (resource: Resource) => void;
  onDelete: (id: string) => Promise<void>;
  onAddStep: (resourceId: string, title: string) => Promise<void>;
  onToggleStep: (step: ResourceStep) => Promise<void>;
  onDeleteStep: (stepId: string) => Promise<void>;
}

export function ResourceDetailSheet({
  resource,
  steps,
  minutesStudied,
  onClose,
  onEdit,
  onDelete,
  onAddStep,
  onToggleStep,
  onDeleteStep,
}: ResourceDetailSheetProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!resource) return null;

  const href = safeExternalHref(resource.url);

  return (
    <>
      <Sheet
        open={Boolean(resource)}
        onClose={onClose}
        title={resource.title}
        footer={
          <>
            <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
              Delete
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onEdit(resource)}>
              Edit
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={resource.status} />
            <Chip>{resource.category}</Chip>
            {resource.provider ? <Chip>{resource.provider}</Chip> : null}
            <Chip tone="accent">{minutesStudied} min studied</Chip>
          </div>

          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-accent underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-input"
            >
              <span>Open resource link</span>
              <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}

          {resource.notes ? (
            <p className="text-sm text-text-muted whitespace-pre-wrap">{resource.notes}</p>
          ) : null}

          <ResourceStepsSection
            resourceId={resource.id}
            steps={steps}
            onAddStep={onAddStep}
            onToggleStep={onToggleStep}
            onDeleteStep={onDeleteStep}
          />
        </div>
      </Sheet>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          void onDelete(resource.id);
        }}
        title="Delete resource?"
        message={`Remove "${resource.title}" and its checklist steps?`}
        confirmLabel="Delete"
        danger
      />
    </>
  );
}
