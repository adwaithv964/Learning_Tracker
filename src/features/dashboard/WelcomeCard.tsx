import { BookOpen, X } from 'lucide-react';
import { Card, IconButton, LinkButton } from '../../components/ui';

export interface WelcomeCardProps {
  onDismiss: () => void;
}

export function WelcomeCard({ onDismiss }: WelcomeCardProps) {
  return (
    <Card className="border-accent space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <BookOpen
            size={20}
            strokeWidth={1.75}
            className="text-accent shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0 space-y-1">
            <h2 className="text-base font-semibold text-text">Welcome to LearnFlow</h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Start by picking 1 or 2 active resources and planning tomorrow&apos;s first 25-minute
              block.
            </p>
          </div>
        </div>
        <IconButton label="Dismiss welcome card" onClick={onDismiss} className="shrink-0">
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </div>
      <div className="flex items-center gap-2">
        <LinkButton to="/about#quick-start" variant="primary" size="sm">
          Quick start
        </LinkButton>
      </div>
    </Card>
  );
}
