import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, ConfirmDialog } from '../../components/ui';

export interface DataActionsCardProps {
  busyAction: string | null;
  onExport: (format: 'json' | 'csv') => Promise<void>;
  onDeleteAll: () => Promise<void>;
}

export function DataActionsCard({ busyAction, onExport, onDeleteAll }: DataActionsCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Card className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-text">Export & print</h2>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={busyAction !== null}
              onClick={() => void onExport('json')}
            >
              {busyAction === 'export-json' ? 'Exporting...' : 'Export JSON'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={busyAction !== null}
              onClick={() => void onExport('csv')}
            >
              {busyAction === 'export-csv' ? 'Exporting...' : 'Export CSV'}
            </Button>
            <Link
              to="/print/daily"
              className="min-h-[44px] px-3 inline-flex items-center rounded-input border border-border bg-surface text-xs font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Daily print view
            </Link>
            <Link
              to="/print/monthly"
              className="min-h-[44px] px-3 inline-flex items-center rounded-input border border-border bg-surface text-xs font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Monthly habit print
            </Link>
          </div>
        </div>

        <div className="border-t border-border pt-3 space-y-2">
          <p className="text-xs font-medium text-danger uppercase tracking-wide">Danger zone</p>
          <p className="text-xs text-text-muted">
            Wipes all your plans, resources, sessions, cards, and habits from this workspace and
            signs you out.
          </p>
          <Button
            variant="danger"
            size="sm"
            disabled={busyAction !== null}
            onClick={() => setConfirmOpen(true)}
          >
            {busyAction === 'delete-data' ? 'Deleting...' : 'Delete my data'}
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          void onDeleteAll();
        }}
        title="Delete all your data?"
        message="This permanently removes all your resources, tasks, study sessions, diary entries, cards, and habits, then signs you out."
        confirmLabel="Delete everything"
        danger
      />
    </>
  );
}
