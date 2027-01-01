import { useRef, useState } from 'react';
import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  LockClosedIcon,
  LockOpenIcon,
  TrashIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import ThemePreviewBanner from '../components/ThemePreviewBanner';
import { useSanctuary, useTheme } from '../hooks/useSanctuary';
import {
  buildCheckInsCsv,
  buildJsonExport,
  parseImportBackup,
  triggerFileDownload,
} from '../services/dataPortability';
import { isCryptoVaultAvailable } from '../services/cryptoVault';
import { getAiReflectionAdapter } from '../services/aiReflectionAdapter';

export default function SettingsVaultScreen() {
  const {
    state,
    updateProfile,
    importStateData,
    eraseAllData,
    isVaultEnabled,
    enableVaultLock,
    lockVaultNow,
    disableVaultLock,
    showToast,
  } = useSanctuary();
  const {
    reducedMotionPref,
    setReducedMotion,
    gentleMode,
    setGentleMode,
    atmosphereMode,
    setAtmosphereMode,
    atmosphere,
  } = useTheme();

  const fileInputRef = useRef(null);
  const aiAdapter = getAiReflectionAdapter();
  const cryptoAvailable = isCryptoVaultAvailable();

  const [nameDraft, setNameDraft] = useState(state.profile.displayName || '');
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [vaultError, setVaultError] = useState('');
  const [vaultBusy, setVaultBusy] = useState(false);

  const [importPreview, setImportPreview] = useState(null);
  const [importError, setImportError] = useState('');
  const [wipeOpen, setWipeOpen] = useState(false);
  const [wipeText, setWipeText] = useState('');

  const handleSaveName = (event) => {
    event.preventDefault();
    updateProfile({ displayName: nameDraft });
    showToast('Greeting name updated.');
  };

  const handleEnableVault = async (event) => {
    event.preventDefault();
    setVaultError('');
    if (passphrase.length < 4) {
      setVaultError('Choose a passphrase with at least 4 characters.');
      return;
    }
    if (passphrase !== confirmPassphrase) {
      setVaultError('Passphrases do not match.');
      return;
    }
    setVaultBusy(true);
    try {
      await enableVaultLock(passphrase);
      setPassphrase('');
      setConfirmPassphrase('');
    } catch (err) {
      setVaultError(err.message || 'Unable to enable vault lock.');
    } finally {
      setVaultBusy(false);
    }
  };

  const handleExportJson = () => {
    triggerFileDownload(
      buildJsonExport(state),
      `digital-sanctuary-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    showToast('JSON backup exported.');
  };

  const handleExportCsv = () => {
    triggerFileDownload(
      buildCheckInsCsv(state.checkIns),
      `digital-sanctuary-checkins-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8'
    );
    showToast('Check-ins CSV exported.');
  };

  const handleFileSelected = async (event) => {
    setImportError('');
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportBackup(text);
      setImportPreview(parsed);
    } catch (err) {
      setImportError(err.message || 'Could not read that backup file.');
    } finally {
      event.target.value = '';
    }
  };

  const handleConfirmWipe = () => {
    if (wipeText.trim().toUpperCase() !== 'ERASE') return;
    eraseAllData();
    setWipeText('');
    setWipeOpen(false);
    setNameDraft('Friend');
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-sanctuary-text">
          Privacy Vault & Settings
        </h1>
        <p className="mt-1 text-sm text-sanctuary-muted">
          You own every entry. Zero accounts, zero trackers, zero cloud sync unless you choose to export your files.
        </p>
      </header>

      {/* Profile */}
      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-sanctuary-text">Personalization</h2>
        <form onSubmit={handleSaveName} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="profile-name" className="mb-1 block text-xs font-medium text-sanctuary-muted">
              Greeting name
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={60}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-sanctuary-border bg-sanctuary-bg px-3.5 text-sm text-sanctuary-text"
            />
          </div>
          <Button type="submit">Save Name</Button>
        </form>

        <div className="border-t border-sanctuary-border pt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="motion-pref" className="mb-1.5 block text-xs font-medium text-sanctuary-muted">
              Motion preference
            </label>
            <select
              id="motion-pref"
              value={reducedMotionPref}
              onChange={(e) => setReducedMotion(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-sanctuary-border bg-sanctuary-bg px-3 text-sm text-sanctuary-text"
            >
              <option value="system">Follow system setting</option>
              <option value="reduce">Reduce motion (calm static)</option>
              <option value="no-preference">Allow gentle animations</option>
            </select>
          </div>

          <div>
            <label htmlFor="atmosphere-pref" className="mb-1.5 block text-xs font-medium text-sanctuary-muted">
              Living sky atmosphere (now: {atmosphere})
            </label>
            <select
              id="atmosphere-pref"
              value={atmosphereMode}
              onChange={(e) => setAtmosphereMode(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-sanctuary-border bg-sanctuary-bg px-3 text-sm text-sanctuary-text"
            >
              <option value="auto">Auto (follow local time)</option>
              <option value="dawn">Dawn (misty peach and sage)</option>
              <option value="day">Daylight (warm sunlit linen)</option>
              <option value="dusk">Dusk (amber horizon)</option>
              <option value="night">Night (calm 2 AM slate)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sanctuary-border pt-4">
          <div className="max-w-md">
            <h3 className="text-sm font-semibold text-sanctuary-text">Gentle Mode</h3>
            <p className="mt-0.5 text-xs text-sanctuary-muted">
              Softens motion, hides Dewdrop counters, and removes foil shimmer across the whole Sanctuary.
            </p>
          </div>
          <Button
            variant={gentleMode ? 'primary' : 'secondary'}
            aria-pressed={gentleMode}
            onClick={() => setGentleMode(!gentleMode)}
          >
            {gentleMode ? 'Gentle Mode: On' : 'Gentle Mode: Off'}
          </Button>
        </div>
      </Card>

      {/* Live Theme Switcher */}
      <ThemePreviewBanner />

      {/* Local Encryption Vault */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-sanctuary-text">
              <LockClosedIcon className="h-5 w-5 text-sanctuary-accent" />
              <span>Client-Side Passphrase Vault</span>
            </h2>
            <p className="mt-0.5 text-xs text-sanctuary-muted">
              Encrypts local browser storage with AES-GCM (256-bit) & PBKDF2-SHA256 so a shared laptop stays private.
            </p>
          </div>
          <Badge tone={isVaultEnabled ? 'calm' : 'neutral'}>
            {isVaultEnabled ? 'Encrypted' : 'Standard local'}
          </Badge>
        </div>

        {!cryptoAvailable ? (
          <p className="text-sm text-sanctuary-warm">
            Web Crypto encryption is unavailable in this browser context.
          </p>
        ) : isVaultEnabled ? (
          <div className="flex flex-wrap gap-2">
            <Button onClick={lockVaultNow}>
              <LockClosedIcon className="h-4 w-4" />
              <span>Lock Vault Now</span>
            </Button>
            <Button variant="secondary" onClick={disableVaultLock}>
              <LockOpenIcon className="h-4 w-4" />
              <span>Remove Passphrase Lock</span>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleEnableVault} className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="password"
                aria-label="New vault passphrase"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Choose a passphrase (min 4 chars)"
                className="min-h-[42px] rounded-xl border border-sanctuary-border bg-sanctuary-bg px-3.5 text-sm text-sanctuary-text"
              />
              <input
                type="password"
                aria-label="Confirm vault passphrase"
                value={confirmPassphrase}
                onChange={(e) => setConfirmPassphrase(e.target.value)}
                placeholder="Confirm passphrase"
                className="min-h-[42px] rounded-xl border border-sanctuary-border bg-sanctuary-bg px-3.5 text-sm text-sanctuary-text"
              />
            </div>
            <p className="text-xs text-sanctuary-muted">
              Your passphrase is never stored or transmitted. If you forget it, encrypted local data cannot be recovered: keep a JSON backup somewhere safe.
            </p>
            {vaultError && (
              <p role="alert" className="text-xs text-sanctuary-crisis">
                {vaultError}
              </p>
            )}
            <Button type="submit" disabled={vaultBusy}>
              {vaultBusy ? 'Encrypting…' : 'Enable Passphrase Lock'}
            </Button>
          </form>
        )}
      </Card>

      {/* Data Ownership (Export / Import / Wipe) */}
      <Card className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-sanctuary-text">
            Data Ownership & Portability
          </h2>
          <p className="mt-0.5 text-xs text-sanctuary-muted">
            Export full JSON backups, spreadsheet-safe CSV check-ins, restore a backup, or erase everything cleanly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={handleExportJson}>
            <ArrowDownTrayIcon className="h-4 w-4" />
            <span>Export JSON Backup</span>
          </Button>
          <Button variant="secondary" onClick={handleExportCsv}>
            <ArrowDownTrayIcon className="h-4 w-4" />
            <span>Export Check-Ins CSV</span>
          </Button>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
            <ArrowUpTrayIcon className="h-4 w-4" />
            <span>Import / Restore JSON</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            aria-label="Import JSON backup file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileSelected}
          />
        </div>

        {importError && (
          <p role="alert" className="text-sm text-sanctuary-crisis">
            {importError}
          </p>
        )}

        <div className="border-t border-sanctuary-border pt-4">
          <Button variant="crisis" onClick={() => setWipeOpen(true)}>
            <TrashIcon className="h-4 w-4" />
            <span>Erase All Local Data</span>
          </Button>
        </div>
      </Card>

      {/* Optional AI Hook Status */}
      <Card className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-sanctuary-text">
            <ShieldCheckIcon className="h-5 w-5 text-sanctuary-calm" />
            <span>AI Reflection Adapter</span>
          </h2>
          <Badge tone="calm">{aiAdapter.providerName}</Badge>
        </div>
        <p className="text-xs leading-relaxed text-sanctuary-muted">
          Optional AI reflection is cleanly isolated behind a disabled-by-default local adapter interface. Zero API keys are needed and zero data ever leaves this device.
        </p>
      </Card>

      {/* Import Preview Modal */}
      <Modal
        open={Boolean(importPreview)}
        onClose={() => setImportPreview(null)}
        title="Restore JSON Backup"
        subtitle="Verified locally before modifying your current sanctuary."
      >
        {importPreview && (
          <div className="space-y-4">
            <ul className="grid grid-cols-2 gap-2 text-sm">
              <li className="rounded-xl bg-sanctuary-elevated p-3">
                Check-ins: <strong>{importPreview.summary.checkIns}</strong>
              </li>
              <li className="rounded-xl bg-sanctuary-elevated p-3">
                Thought records: <strong>{importPreview.summary.thoughtRecords}</strong>
              </li>
              <li className="rounded-xl bg-sanctuary-elevated p-3">
                Step ladders: <strong>{importPreview.summary.fearLadders}</strong>
              </li>
              <li className="rounded-xl bg-sanctuary-elevated p-3">
                Journal entries: <strong>{importPreview.summary.journalEntries}</strong>
              </li>
            </ul>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={() => setImportPreview(null)}>
                Cancel
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  importStateData(importPreview.state, 'replace');
                  setImportPreview(null);
                }}
              >
                Replace All
              </Button>
              <Button
                onClick={() => {
                  importStateData(importPreview.state, 'merge');
                  setImportPreview(null);
                }}
              >
                Merge Safely
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Erase All Data Modal */}
      <Modal
        open={wipeOpen}
        onClose={() => setWipeOpen(false)}
        title="Erase All Local Data?"
        subtitle="This permanently removes every check-in, thought record, journal entry, care log, and safety plan stored in this browser."
      >
        <div className="space-y-4">
          <p className="text-sm text-sanctuary-muted">
            Type <strong className="text-sanctuary-text">ERASE</strong> below to confirm. Export a JSON backup first if you want a copy.
          </p>
          <input
            type="text"
            aria-label="Type ERASE to confirm"
            value={wipeText}
            onChange={(e) => setWipeText(e.target.value)}
            placeholder="ERASE"
            className="min-h-[42px] w-full rounded-xl border border-sanctuary-border bg-sanctuary-bg px-3.5 text-sm text-sanctuary-text"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setWipeOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={wipeText.trim().toUpperCase() !== 'ERASE'}
              onClick={handleConfirmWipe}
            >
              Permanently Erase
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
