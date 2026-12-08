import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { WifiOff } from 'lucide-react';
import { Button, Card, Toast } from '../../components/ui';
import { useOnlineStatus } from './useOnlineStatus';

export const SW_UPDATE_INTERVAL_MS = 60 * 60 * 1000;

function triggerSwUpdate(registration: ServiceWorkerRegistration | undefined): void {
  if (!registration) return;
  void Promise.resolve(registration.update()).catch(() => {
    // Ignore transient network errors while checking for service worker updates
  });
}

export function PwaStatusBar() {
  const online = useOnlineStatus();
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | undefined>(undefined);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, swRegistration) {
      if (!swRegistration) return;
      setRegistration(swRegistration);
      triggerSwUpdate(swRegistration);
    },
  });

  useEffect(() => {
    if (!registration) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerSwUpdate(registration);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    const intervalId = window.setInterval(() => {
      triggerSwUpdate(registration);
    }, SW_UPDATE_INTERVAL_MS);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, [registration]);

  if (online && !needRefresh) return null;

  return (
    <div className="space-y-2 mb-4 print:hidden">
      {!online ? (
        <Toast tone="info" icon={WifiOff} message="You are offline. Viewing cached app shell." />
      ) : null}

      {needRefresh ? (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-2">
          <Toast tone="info" message="A new version is available" className="border-0 p-0" />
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
