import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampNumber,
  escapeCsvCell,
  sanitizeStringArray,
  sanitizeText,
} from '../src/utils/validation.js';
import { getGreeting, toLocalDateKey } from '../src/utils/date.js';
import {
  countTotalCareMoments,
  createDefaultState,
  loadState,
  normalizeState,
  saveState,
} from '../src/services/storage.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, val) => map.set(key, String(val)),
    removeItem: (key) => map.delete(key),
  };
}

test('validation helpers clamp numbers and sanitize inputs', () => {
  assert.equal(clampNumber(150, 0, 100), 100);
  assert.equal(clampNumber(-20, 0, 100), 0);
  assert.equal(clampNumber('bad', 0, 100, 42), 42);
  assert.equal(sanitizeText('  hello  ', 3), 'hel');
  assert.deepEqual(sanitizeStringArray(['sleep', 'sleep', '  ', 123, 'walk']), [
    'sleep',
    'walk',
  ]);
});

test('escapeCsvCell neutralizes spreadsheet formulas and quotes commas', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('  =SUM(A1)'), "'  =SUM(A1)");
  assert.equal(escapeCsvCell('+cmd'), "'+cmd");
  assert.equal(escapeCsvCell('-1+1'), "'-1+1");
  assert.equal(escapeCsvCell('@evil'), "'@evil");
  assert.equal(escapeCsvCell('hello, "world"'), '"hello, ""world"""');
});

test('date helpers format local date keys and greetings', () => {
  assert.equal(toLocalDateKey(new Date(2026, 0, 5, 10, 0)), '2026-01-05');
  assert.equal(getGreeting(new Date(2026, 0, 5, 9, 0)), 'Good morning,');
  assert.equal(getGreeting(new Date(2026, 0, 5, 14, 0)), 'Good afternoon,');
  assert.equal(getGreeting(new Date(2026, 0, 5, 20, 0)), 'Good evening,');
});

test('storage saves, loads, and recovers from corrupted JSON gracefully', () => {
  const storage = createMemoryStorage();
  const state = createDefaultState();
  state.profile.displayName = 'Priya';
  state.checkIns.push({
    id: 'c1',
    createdAt: new Date().toISOString(),
    moodId: 'calm',
    label: 'Calm',
    emoji: '😌',
    valence: 0.7,
    energy: -0.45,
    intensity: 50,
    tags: ['sleep'],
    note: 'Slept well',
  });

  assert.equal(saveState(state, storage), true);
  const loaded = loadState(storage);
  assert.equal(loaded.profile.displayName, 'Priya');
  assert.equal(loaded.checkIns.length, 1);

  storage.setItem('digital_sanctuary_v1', '{not valid json');
  const recovered = loadState(storage);
  assert.equal(recovered.schemaVersion, 1);
  assert.equal(recovered.checkIns.length, 0);
});

test('normalizeState always keeps AI reflection disabled by default', () => {
  const normalized = normalizeState({
    profile: { aiReflectionEnabled: true, theme: 'invalid', palette: 'neon' },
  });
  assert.equal(normalized.profile.aiReflectionEnabled, false);
  assert.equal(normalized.profile.theme, 'dark');
  assert.equal(normalized.profile.palette, 'sage');
});

test('countTotalCareMoments honors rest days as gentle care', () => {
  const care = {
    completions: { '2026-12-20': ['water', 'outside'], '2026-12-21': ['water'] },
    restDays: ['2026-12-22'],
  };
  assert.equal(countTotalCareMoments(care), 4);
});
