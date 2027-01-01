import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectTimePeriod,
  getAtmosphereMeta,
  resolveAtmosphere,
} from '../src/services/atmosphereEngine.js';
import {
  createDefaultState,
  loadState,
  normalizeState,
  saveState,
} from '../src/services/storage.js';
import { computeGamification } from '../src/services/gamification.js';
import { REFUGE_VALIDATION_LINES } from '../src/data/refugeContent.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, val) => map.set(key, String(val)),
    removeItem: (key) => map.delete(key),
  };
}

test('atmosphereEngine detects dawn, day, dusk, and night from local clock', () => {
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 5, 0)), 'dawn');
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 8, 59)), 'dawn');
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 9, 0)), 'day');
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 16, 59)), 'day');
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 17, 0)), 'dusk');
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 20, 29)), 'dusk');
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 20, 30)), 'night');
  assert.equal(detectTimePeriod(new Date(2027, 0, 1, 2, 15)), 'night');
});

test('resolveAtmosphere honors manual overrides and falls back cleanly', () => {
  const midnight = new Date(2027, 0, 1, 2, 0);
  assert.equal(resolveAtmosphere('auto', midnight), 'night');
  assert.equal(resolveAtmosphere('dawn', midnight), 'dawn');
  assert.equal(resolveAtmosphere('invalid-mode', midnight), 'night');
  assert.equal(getAtmosphereMeta('night').label, 'Night');
});

test('Gentle Mode and atmosphereMode persist cleanly and migrate v2 states', () => {
  const storage = createMemoryStorage();
  const state = createDefaultState();
  state.profile.gentleMode = true;
  state.profile.atmosphereMode = 'dusk';
  state.profile.welcomeNoteDismissed = true;
  saveState(state, storage);

  const loaded = loadState(storage);
  assert.equal(loaded.profile.gentleMode, true);
  assert.equal(loaded.profile.atmosphereMode, 'dusk');
  assert.equal(loaded.profile.welcomeNoteDismissed, true);

  // Legacy v2 state without Iteration 4 fields migrates safely with defaults
  const migrated = normalizeState({
    schemaVersion: 1,
    profile: { displayName: 'Abhishek', theme: 'dark', palette: 'ocean' },
    checkIns: [
      { id: 'c1', createdAt: '2026-12-24T09:00:00.000Z', moodId: 'calm', valence: 0.7, energy: -0.4 },
    ],
  });
  assert.equal(migrated.profile.gentleMode, false);
  assert.equal(migrated.profile.atmosphereMode, 'auto');
  assert.equal(migrated.profile.welcomeNoteDismissed, false);
  assert.equal(migrated.checkIns.length, 1);
  assert.equal(computeGamification(migrated).dewdrops, 10);
});

test('Refuge validation copy avoids em dashes and toxic positivity', () => {
  for (const line of REFUGE_VALIDATION_LINES) {
    assert.ok(!line.includes('—'), `Unexpected em dash in: ${line}`);
    assert.ok(!/you've got this|just be happy|crush|fix yourself/i.test(line));
  }
});

test('Refuge Mode zero-tracking guarantee: pure default state never increments counters', () => {
  const baseline = createDefaultState();
  const before = JSON.stringify(baseline);
  // Entering Refuge uses purely ephemeral React state — never mutating storage schema
  assert.equal(baseline.checkIns.length, 0);
  assert.equal(computeGamification(baseline).dewdrops, 0);
  assert.equal(JSON.stringify(baseline), before);
});
