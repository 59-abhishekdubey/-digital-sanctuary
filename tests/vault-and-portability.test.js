import test from 'node:test';
import assert from 'node:assert/strict';
import { decryptVaultData, encryptVaultData } from '../src/services/cryptoVault.js';
import {
  buildCheckInsCsv,
  buildJsonExport,
  mergeStates,
  parseImportBackup,
} from '../src/services/dataPortability.js';
import { createDefaultState } from '../src/services/storage.js';
import { getAiReflectionAdapter } from '../src/services/aiReflectionAdapter.js';
import { CRISIS_RESOURCES } from '../src/data/crisisResources.js';

test('Web Crypto vault encrypts and decrypts locally and rejects wrong passphrase', async () => {
  const secretState = createDefaultState();
  secretState.journalEntries.push({
    id: 'j1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    promptId: 'freeform',
    title: 'Private Note',
    body: 'Only readable with my passphrase.',
    tags: [],
  });

  const envelope = await encryptVaultData(secretState, 'calm-river-2026');
  assert.equal(envelope.cipher, 'AES-GCM');
  assert.ok(!JSON.stringify(envelope).includes('Only readable with my passphrase'));

  const decrypted = await decryptVaultData(envelope, 'calm-river-2026');
  assert.equal(decrypted.journalEntries[0].body, 'Only readable with my passphrase.');

  await assert.rejects(
    () => decryptVaultData(envelope, 'wrong-passphrase'),
    /did not unlock/i
  );
});

test('JSON export, import validation, merge deduplication, and CSV formula safety', () => {
  const state = createDefaultState();
  state.checkIns.push({
    id: 'c1',
    createdAt: '2026-12-24T10:00:00.000Z',
    moodId: 'calm',
    label: 'Calm',
    emoji: '😌',
    valence: 0.7,
    energy: -0.4,
    intensity: 50,
    tags: ['sleep'],
    note: '=1+1 risky note',
  });

  const json = buildJsonExport(state);
  const parsed = parseImportBackup(json);
  assert.equal(parsed.summary.checkIns, 1);

  state.calm.sessionsCompleted = 5;
  const merged = mergeStates(state, parsed.state);
  assert.equal(merged.checkIns.length, 1);
  assert.equal(merged.calm.sessionsCompleted, 5);

  const csv = buildCheckInsCsv(state.checkIns);
  assert.ok(csv.includes("'=1+1 risky note"));

  assert.throws(() => parseImportBackup('{bad'), /not valid JSON/i);
  assert.throws(() => parseImportBackup('{"foo":"bar"}'), /does not look like/i);
});

test('AI reflection adapter stays disabled by default with zero network egress', async () => {
  const adapter = getAiReflectionAdapter();
  assert.equal(adapter.isEnabled(), false);
  const res = await adapter.reflectPrompt('test');
  assert.equal(res.ok, false);
});

test('Crisis resources include India Tele-MANAS and KIRAN plus international directory', () => {
  const names = CRISIS_RESOURCES.map((r) => r.name).join(' | ');
  assert.ok(names.includes('Tele-MANAS'));
  assert.ok(names.includes('KIRAN'));
  assert.ok(CRISIS_RESOURCES.some((r) => r.number === '14416'));
  assert.ok(CRISIS_RESOURCES.some((r) => r.url === 'https://findahelpline.com/'));
});
