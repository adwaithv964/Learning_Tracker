import { useState } from 'react';
import { Button, Card, Toast } from '../../components/ui';
import { useAuth } from '../auth/authContext';

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSignOut = async () => {
    setErrorMsg(null);
    setSigningOut(true);
    const { error } = await signOut();
    setSigningOut(false);
    if (error) {
      setErrorMsg(error);
    }
  };

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <h1 id="page-heading" className="text-lg font-semibold leading-tight text-text">
        Settings
      </h1>

      {errorMsg ? (
        <Toast tone="danger" message={errorMsg} onDismiss={() => setErrorMsg(null)} />
      ) : null}

      <Card className="space-y-3">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-wide">Account</p>
          <p className="text-sm font-medium text-text mt-1">{user?.email ?? 'Signed in'}</p>
        </div>
        <Button variant="secondary" onClick={handleSignOut} disabled={signingOut}>
          {signingOut ? 'Signing out...' : 'Sign out'}
        </Button>
      </Card>

      <Card>
        <p className="text-sm text-text-muted">
          Theme, timezone, active resource limit, habits, export, and print views will appear here.
        </p>
      </Card>
    </section>
  );
}
