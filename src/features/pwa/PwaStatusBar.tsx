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
    <div className="space-y-2 mb-4 print:hidden">
      {!online ? (
        <Toast tone="info" icon={WifiOff} message="You are offline. Viewing cached app shell." />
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
