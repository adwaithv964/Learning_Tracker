import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Checkbox, IconButton, Input, ProgressBar } from '../../components/ui';
import type { ResourceStep } from '../../lib/db';
import { computeStepProgress } from '../../lib/logic/resources';

export interface ResourceStepsSectionProps {
  resourceId: string;
  steps: readonly ResourceStep[];
  onAddStep: (resourceId: string, title: string) => Promise<void>;
  onToggleStep: (step: ResourceStep) => Promise<void>;
  onDeleteStep: (stepId: string) => Promise<void>;
}

export function ResourceStepsSection({
  resourceId,
  steps,
  onAddStep,
  onToggleStep,
  onDeleteStep,
}: ResourceStepsSectionProps) {
  const [stepTitle, setStepTitle] = useState('');
  const [addingStep, setAddingStep] = useState(false);
  const progress = computeStepProgress(steps);

  const handleAddStep = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = stepTitle.trim();
    if (!trimmed) return;
    setAddingStep(true);
    try {
      await onAddStep(resourceId, trimmed);
      setStepTitle('');
    } finally {
      setAddingStep(false);
    }
  };

  return (
    <div className="space-y-2 border-t border-border pt-3">
      <p className="text-sm font-semibold text-text">Steps checklist</p>
      {progress.total > 0 ? (
        <ProgressBar value={progress.done} max={progress.total} label="Steps progress" />
      ) : (
        <p className="text-xs text-text-muted">No steps added yet.</p>
      )}
      <div className="space-y-1">
        {steps.map((step) => (
          <div key={step.id} className="flex items-center gap-1">
            <Checkbox
              label={step.title}
              checked={step.done}
              onChange={() => void onToggleStep(step)}
              className="flex-1 min-w-0"
            />
            <IconButton
              label={`Delete step ${step.title}`}
              onClick={() => void onDeleteStep(step.id)}
            >
              <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
            </IconButton>
          </div>
        ))}
      </div>
      <form onSubmit={handleAddStep} className="flex items-end gap-2 pt-1">
        <div className="flex-1">
          <Input
            label="New step"
            value={stepTitle}
            onChange={(e) => setStepTitle(e.target.value)}
            placeholder="Add a chapter or lab..."
          />
        </div>
        <Button type="submit" variant="secondary" disabled={addingStep || !stepTitle.trim()}>
          Add
        </Button>
      </form>
    </div>
  );
}
