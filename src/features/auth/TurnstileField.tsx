import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import type { RefObject } from 'react';
import { Toast } from '../../components/ui';

interface TurnstileFieldProps {
  siteKey: string | null;
  turnstileRef: RefObject<TurnstileInstance | undefined>;
  onTokenChange: (token: string | null) => void;
  statusMessage: string | null;
  onStatusChange: (message: string | null) => void;
}

export function TurnstileField({
  siteKey,
  turnstileRef,
  onTokenChange,
  statusMessage,
  onStatusChange,
}: TurnstileFieldProps) {
  if (!siteKey) return null;

  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

  return (
    <div className="space-y-2">
      <Turnstile
        ref={turnstileRef}
        siteKey={siteKey}
        options={{ theme, size: 'flexible' }}
        onSuccess={(token) => {
          onStatusChange(null);
          onTokenChange(token);
        }}
        onExpire={() => {
          onTokenChange(null);
          onStatusChange('Security check expired. Please verify again.');
        }}
        onError={() => {
          onTokenChange(null);
          onStatusChange('Security check could not load. Please retry.');
        }}
        scriptOptions={{
          onError: () => {
            onTokenChange(null);
            onStatusChange('Security check script failed to load. Refresh and try again.');
          },
        }}
      />
      {statusMessage ? <Toast tone="danger" message={statusMessage} /> : null}
    </div>
  );
}
