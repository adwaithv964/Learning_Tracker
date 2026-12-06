import { useRegisterSW } from 'virtual:pwa-register/react';
import { WifiOff } from 'lucide-react';
import { Button, Card, Toast } from '../../components/ui';
import { useOnlineStatus } from './useOnlineStatus';

export function PwaStatusBar() {
  const online = useOnlineStatus();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (online && !needRefresh) return null;

  return (
    <div className="space-y-2 mb-4">
      {!online ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-card border border-border bg-surface px-3 py-2 text-xs font-medium text-text"
        >
          <WifiOff
            size={18}
            strokeWidth={1.75}
            className="text-text-muted shrink-0"
            aria-hidden="true"
          />
          <span>You are offline. Viewing cached app shell.</span>
        </div>
      ) : null}

      {needRefresh ? (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-2">
          <Toast
            tone="info"
            message="A new version of LearnFlow is ready."
            className="border-0 p-0"
          />
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setNeedRefresh(false)}>
              Later
            </Button>
            <Button size="sm" onClick={() => void updateServiceWorker(true)}>
              Reload
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
