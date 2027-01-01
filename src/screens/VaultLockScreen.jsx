import { useState } from 'react';
import { LockClosedIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CrisisModal } from '../components/layout/CrisisModal';
import { useSanctuary } from '../hooks/useSanctuary';

export default function VaultLockScreen() {
  const { unlockVault } = useSanctuary();
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [crisisOpen, setCrisisOpen] = useState(false);

  const handleUnlock = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await unlockVault(passphrase);
      setPassphrase('');
    } catch (err) {
      setError(err.message || 'Unable to unlock vault.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-sanctuary-bg px-4 py-10 text-sanctuary-text">
      <Card className="w-full max-w-md space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sanctuary-accent-soft text-sanctuary-accent">
          <LockClosedIcon className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-sanctuary-text">
            Digital Sanctuary is Locked
          </h1>
          <p className="mt-1 text-sm text-sanctuary-muted">
            Enter your local passphrase to decrypt your private reflections.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-3 text-left">
          <label htmlFor="unlock-passphrase" className="sr-only">
            Vault passphrase
          </label>
          <input
            id="unlock-passphrase"
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Enter passphrase"
            autoFocus
            className="min-h-[46px] w-full rounded-xl border border-sanctuary-border bg-sanctuary-bg px-4 text-sm text-sanctuary-text"
          />
          {error && (
            <p role="alert" className="text-xs text-sanctuary-crisis">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy || !passphrase}>
            {busy ? 'Unlocking…' : 'Unlock Sanctuary'}
          </Button>
        </form>

        <div className="border-t border-sanctuary-border pt-4">
          <button
            type="button"
            onClick={() => setCrisisOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sanctuary-crisis underline underline-offset-2"
          >
            <ExclamationTriangleIcon className="h-4 w-4" />
            <span>Need help right now?</span>
          </button>
        </div>
      </Card>

      <CrisisModal open={crisisOpen} onClose={() => setCrisisOpen(false)} />
    </div>
  );
}
